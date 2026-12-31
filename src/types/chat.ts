export type UserRole = 'admin' | 'member';

export interface User {
  id: string;
  name: string;
  email: string;
  title: string;
  initials: string;
  role: UserRole;
  workspaceIds: string[];
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  memberIds: string[];
}

export interface Folder {
  id: string;
  workspaceId: string;
  name: string;
}

export type MessageRole = 'user' | 'assistant';

export type MessageRating = 'up' | 'down' | null;

export interface Message {
  id: string;
  chatId: string;
  parentId: string | null;
  role: MessageRole;
  content: string;
  createdAt: string;
  modelId?: string;
  rating?: MessageRating;
  editedFromId?: string;
  error?: string;
  isStopped?: boolean;
}

export interface Chat {
  id: string;
  workspaceId: string;
  ownerId: string;
  folderId: string | null;
  title: string;
  modelId: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  activeLeafId: string | null;
  messages: Message[];
}

export interface ChatSummary {
  id: string;
  workspaceId: string;
  folderId: string | null;
  title: string;
  modelId: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  preview: string;
}

export interface ModelOption {
  id: string;
  name: string;
  shortName: string;
  description: string;
  contextWindow: string;
  speedLabel: 'Fast' | 'Balanced' | 'Deep';
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type DateGroupKey = 'Pinned' | 'Today' | 'Yesterday' | 'Previous 7 days' | 'Older';

export interface ChatGroup {
  label: DateGroupKey;
  chats: ChatSummary[];
}

export interface MessageBranchInfo {
  siblingIds: string[];
  activeIndex: number;
  total: number;
}
