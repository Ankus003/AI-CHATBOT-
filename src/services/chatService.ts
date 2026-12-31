import { SEED_CHATS, SEED_FOLDERS, SEED_MODELS, SEED_USERS, SEED_WORKSPACES } from '../data/seed';
import type {
  Chat,
  ChatSummary,
  Folder,
  Message,
  MessageBranchInfo,
  MessageRating,
  ModelOption,
  User,
  Workspace,
} from '../types/chat';
import { createId } from '../utils/id';
import { isValidEntityId, sanitizeTextInput } from '../utils/security';
import { API_CONFIG, ApiError, assertNetworkReady, wait } from './apiClient';

/**
 * In-memory mock repository behind an async service boundary.
 * Replace the internals with `fetch()` calls to your backend API without changing React components.
 */
let chatsStore: Chat[] = structuredClone(SEED_CHATS);
const workspacesStore: Workspace[] = structuredClone(SEED_WORKSPACES);
const foldersStore: Folder[] = structuredClone(SEED_FOLDERS);
const modelsStore: ModelOption[] = structuredClone(SEED_MODELS);

// Authenticated actor context (will be switched dynamically via Sign-In in Stage 4)
const currentActor: User = structuredClone(SEED_USERS[0]!);

function assertWorkspaceAccess(workspaceId: string): Workspace {
  if (!isValidEntityId(workspaceId)) {
    throw new ApiError(
      'VALIDATION_ERROR',
      'Invalid workspace identifier.',
      'Reload the page and select a workspace from the sidebar.',
    );
  }
  const workspace = workspacesStore.find((ws) => ws.id === workspaceId);
  if (!workspace || !workspace.memberIds.includes(currentActor.id)) {
    throw new ApiError(
      'FORBIDDEN',
      'You do not have access to this workspace.',
      'Switch to an assigned workspace or request access from an administrator.',
    );
  }
  return workspace;
}

function assertChatAccess(chatId: string, options: { requireOwner?: boolean } = {}): Chat {
  if (!isValidEntityId(chatId)) {
    throw new ApiError(
      'VALIDATION_ERROR',
      'Invalid conversation identifier.',
      'Select a conversation from your history list or start a new chat.',
    );
  }
  const chat = chatsStore.find((item) => item.id === chatId);
  if (!chat) {
    throw new ApiError(
      'NOT_FOUND',
      'This conversation could not be found.',
      'It may have been deleted. Start a new chat or choose another from the sidebar.',
    );
  }
  assertWorkspaceAccess(chat.workspaceId);

  // Enforce row-level ownership (prevent IDOR across users even inside shared workspaces).
  // Mutations default to owner-only; workspace admins may only inspect shared workspace threads.
  const isOwner = chat.ownerId === currentActor.id;
  const allowAdminRead = !options.requireOwner && currentActor.role === 'admin';
  if (!isOwner && !allowAdminRead) {
    throw new ApiError(
      'FORBIDDEN',
      'You do not have permission to view or modify this conversation.',
      'Return to your workspace history to open one of your own conversations.',
    );
  }
  return chat;
}

function toSummary(chat: Chat): ChatSummary {
  const activePath = getActiveThread(chat);
  const lastMessage = activePath[activePath.length - 1];
  const rawPreview = lastMessage ? lastMessage.content.replace(/[#>*_`]/g, '').trim() : '';
  return {
    id: chat.id,
    workspaceId: chat.workspaceId,
    folderId: chat.folderId,
    title: chat.title,
    modelId: chat.modelId,
    pinned: chat.pinned,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
    messageCount: activePath.length,
    preview: rawPreview.slice(0, 120),
  };
}

/**
 * Walks parent pointers from `activeLeafId` back to root to produce the linear visible thread.
 */
export function getActiveThread(chat: Chat): Message[] {
  if (chat.messages.length === 0) return [];
  const byId = new Map<string, Message>();
  for (const msg of chat.messages) {
    byId.set(msg.id, msg);
  }

  let cursor: Message | undefined = chat.activeLeafId ? byId.get(chat.activeLeafId) : undefined;
  if (!cursor) {
    cursor = chat.messages[chat.messages.length - 1];
  }

  const thread: Message[] = [];
  const seen = new Set<string>();
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id);
    thread.unshift(cursor);
    cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
  }
  return thread;
}

/**
 * Returns sibling branch metadata for any message (for 1 / 2 navigation controls).
 */
export function getBranchInfo(messages: Message[], messageId: string): MessageBranchInfo {
  const target = messages.find((m) => m.id === messageId);
  if (!target) {
    return { siblingIds: [messageId], activeIndex: 0, total: 1 };
  }
  const siblings = messages
    .filter((m) => m.parentId === target.parentId && m.role === target.role)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const idx = siblings.findIndex((m) => m.id === messageId);
  return {
    siblingIds: siblings.map((s) => s.id),
    activeIndex: idx === -1 ? 0 : idx,
    total: Math.max(1, siblings.length),
  };
}

function findDeepestLeaf(messages: Message[], startId: string): string {
  const childrenByParent = new Map<string, Message[]>();
  for (const msg of messages) {
    if (!msg.parentId) continue;
    const list = childrenByParent.get(msg.parentId) ?? [];
    list.push(msg);
    childrenByParent.set(msg.parentId, list);
  }

  let currentId = startId;
  const seen = new Set<string>();
  while (!seen.has(currentId)) {
    seen.add(currentId);
    const children = childrenByParent.get(currentId);
    if (!children || children.length === 0) break;
    children.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    currentId = children[0]!.id;
  }
  return currentId;
}

function deriveTitle(prompt: string): string {
  const clean = sanitizeTextInput(prompt, 120).replace(/\s+/g, ' ');
  if (!clean) return 'New conversation';
  return clean.length > 52 ? `${clean.slice(0, 49).trimEnd()}…` : clean;
}

export const chatService = {
  async getCurrentUser(): Promise<User> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs / 2);
    return structuredClone(currentActor);
  },

  async listModels(): Promise<ModelOption[]> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs / 2);
    return structuredClone(modelsStore);
  },

  async listWorkspaces(): Promise<Workspace[]> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs);
    return structuredClone(workspacesStore.filter((ws) => ws.memberIds.includes(currentActor.id)));
  },

  async listFolders(workspaceId: string): Promise<Folder[]> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs / 2);
    assertWorkspaceAccess(workspaceId);
    return structuredClone(foldersStore.filter((folder) => folder.workspaceId === workspaceId));
  },

  async listChats(params: {
    workspaceId: string;
    folderId?: string | null;
    search?: string;
  }): Promise<ChatSummary[]> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs);
    assertWorkspaceAccess(params.workspaceId);

    // Parameterised in-memory filtering using normalized substring matching (no regex/eval)
    const normalizedQuery = sanitizeTextInput(params.search ?? '', 120).toLowerCase();

    const visible = chatsStore.filter((chat) => {
      if (chat.workspaceId !== params.workspaceId) return false;
      if (chat.ownerId !== currentActor.id && currentActor.role !== 'admin') return false;
      if (params.folderId && chat.folderId !== params.folderId) return false;

      if (normalizedQuery) {
        const titleHit = chat.title.toLowerCase().includes(normalizedQuery);
        const bodyHit = chat.messages.some((m) =>
          m.content.toLowerCase().includes(normalizedQuery),
        );
        return titleHit || bodyHit;
      }
      return true;
    });

    return visible.map(toSummary);
  },

  async getChat(chatId: string): Promise<Chat> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs);
    return structuredClone(assertChatAccess(chatId));
  },

  async createChat(input: {
    workspaceId: string;
    folderId?: string | null;
    modelId?: string;
    initialPrompt?: string;
  }): Promise<Chat> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs);
    assertWorkspaceAccess(input.workspaceId);

    const modelExists = modelsStore.some((m) => m.id === input.modelId);
    const chosenModelId = modelExists && input.modelId ? input.modelId : modelsStore[0]!.id;

    // Validate folder belongs to the same workspace if supplied
    let validFolderId: string | null = null;
    if (input.folderId) {
      const folder = foldersStore.find(
        (f) => f.id === input.folderId && f.workspaceId === input.workspaceId,
      );
      if (folder) validFolderId = folder.id;
    }

    const now = new Date().toISOString();
    const newChat: Chat = {
      id: createId('chat'),
      workspaceId: input.workspaceId,
      ownerId: currentActor.id,
      folderId: validFolderId,
      title: input.initialPrompt ? deriveTitle(input.initialPrompt) : 'New conversation',
      modelId: chosenModelId,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      activeLeafId: null,
      messages: [],
    };

    chatsStore = [newChat, ...chatsStore];
    return structuredClone(newChat);
  },

  async updateChatModel(chatId: string, modelId: string): Promise<Chat> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs / 2);
    const chat = assertChatAccess(chatId, { requireOwner: true });
    if (!modelsStore.some((m) => m.id === modelId)) {
      throw new ApiError(
        'VALIDATION_ERROR',
        'Selected model is not available.',
        'Choose one of the listed models in the selector.',
      );
    }
    chat.modelId = modelId;
    chat.updatedAt = new Date().toISOString();
    return structuredClone(chat);
  },

  async appendMessage(input: {
    chatId: string;
    parentId: string | null;
    role: 'user' | 'assistant';
    content: string;
    modelId?: string;
    editedFromId?: string;
    isStopped?: boolean;
    error?: string;
  }): Promise<{ chat: Chat; message: Message }> {
    assertNetworkReady();
    const chat = assertChatAccess(input.chatId, { requireOwner: true });

    // Explicit allowlist — prevents mass assignment of unexpected properties
    const cleanContent = sanitizeTextInput(input.content, 16000);
    if (!cleanContent && input.role === 'user') {
      throw new ApiError(
        'VALIDATION_ERROR',
        'Message cannot be empty.',
        'Enter a question or instruction before sending.',
      );
    }

    if (input.parentId !== null) {
      const parentExists = chat.messages.some((m) => m.id === input.parentId);
      if (!parentExists) {
        throw new ApiError(
          'VALIDATION_ERROR',
          'Could not attach message to the selected thread point.',
          'Reload the conversation and try again.',
        );
      }
    }

    const now = new Date().toISOString();
    const message: Message = {
      id: createId('msg'),
      chatId: chat.id,
      parentId: input.parentId,
      role: input.role,
      content: cleanContent,
      createdAt: now,
      modelId: input.modelId,
      rating: null,
      editedFromId: input.editedFromId,
      isStopped: input.isStopped,
      error: input.error,
    };

    chat.messages.push(message);
    chat.activeLeafId = message.id;
    chat.updatedAt = now;

    if (chat.title === 'New conversation' && input.role === 'user') {
      chat.title = deriveTitle(cleanContent);
    }

    return { chat: structuredClone(chat), message: structuredClone(message) };
  },

  async updateMessageContent(input: {
    chatId: string;
    messageId: string;
    content: string;
    isStopped?: boolean;
    error?: string;
  }): Promise<Chat> {
    assertNetworkReady();
    const chat = assertChatAccess(input.chatId, { requireOwner: true });
    const msg = chat.messages.find((m) => m.id === input.messageId);
    if (!msg) {
      throw new ApiError(
        'NOT_FOUND',
        'Message not found.',
        'Refresh the conversation to see the latest messages.',
      );
    }
    msg.content = sanitizeTextInput(input.content, 24000);
    msg.isStopped = input.isStopped;
    msg.error = input.error;
    chat.updatedAt = new Date().toISOString();
    return structuredClone(chat);
  },

  async rateMessage(input: {
    chatId: string;
    messageId: string;
    rating: MessageRating;
  }): Promise<Chat> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs / 2);
    const chat = assertChatAccess(input.chatId, { requireOwner: true });
    const msg = chat.messages.find((m) => m.id === input.messageId);
    if (!msg || msg.role !== 'assistant') {
      throw new ApiError(
        'NOT_FOUND',
        'Assistant message could not be rated.',
        'Refresh the conversation and try again.',
      );
    }
    const allowed: MessageRating[] = ['up', 'down', null];
    if (!allowed.includes(input.rating)) {
      throw new ApiError(
        'VALIDATION_ERROR',
        'Invalid rating value.',
        'Use the thumbs up or thumbs down buttons.',
      );
    }
    msg.rating = input.rating;
    return structuredClone(chat);
  },

  async switchBranch(chatId: string, targetMessageId: string): Promise<Chat> {
    assertNetworkReady();
    const chat = assertChatAccess(chatId);
    const exists = chat.messages.some((m) => m.id === targetMessageId);
    if (!exists) {
      throw new ApiError(
        'NOT_FOUND',
        'Branch could not be found.',
        'Refresh the conversation to restore the latest thread.',
      );
    }
    chat.activeLeafId = findDeepestLeaf(chat.messages, targetMessageId);
    return structuredClone(chat);
  },

  /**
   * Forks the visible thread up through `upToMessageId` into a new standalone conversation.
   */
  async branchChatFromMessage(chatId: string, upToMessageId: string): Promise<Chat> {
    assertNetworkReady();
    await wait(API_CONFIG.simulatedLatencyMs);
    const source = assertChatAccess(chatId);
    const thread = getActiveThread(source);
    const cutoffIndex = thread.findIndex((m) => m.id === upToMessageId);
    if (cutoffIndex === -1) {
      throw new ApiError(
        'NOT_FOUND',
        'Could not locate the message to branch from.',
        'Select a visible message in the current thread and try again.',
      );
    }

    const slice = thread.slice(0, cutoffIndex + 1);
    const newChatId = createId('chat');
    const idMap = new Map<string, string>();
    const clonedMessages: Message[] = slice.map((msg) => {
      const nextId = createId('msg');
      idMap.set(msg.id, nextId);
      return {
        id: nextId,
        chatId: newChatId,
        parentId: msg.parentId ? (idMap.get(msg.parentId) ?? null) : null,
        role: msg.role,
        content: msg.content,
        createdAt: msg.createdAt,
        modelId: msg.modelId,
        rating: null,
        editedFromId: msg.editedFromId,
        isStopped: msg.isStopped,
        error: msg.error,
      };
    });

    const now = new Date().toISOString();
    const branchedChat: Chat = {
      id: newChatId,
      workspaceId: source.workspaceId,
      ownerId: currentActor.id,
      folderId: source.folderId,
      title: `${source.title} (branch)`,
      modelId: source.modelId,
      pinned: false,
      createdAt: now,
      updatedAt: now,
      activeLeafId: clonedMessages[clonedMessages.length - 1]?.id ?? null,
      messages: clonedMessages,
    };

    chatsStore = [branchedChat, ...chatsStore];
    return structuredClone(branchedChat);
  },
};
