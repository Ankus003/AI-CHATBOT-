import { useEffect } from 'react';
import { ChatHeader } from './components/chat/ChatHeader';
import { Composer } from './components/chat/Composer';
import { MessageList } from './components/chat/MessageList';
import { WelcomeView } from './components/chat/WelcomeView';
import { AppShell } from './components/layout/AppShell';
import { Sidebar } from './components/layout/Sidebar';
import { Toast } from './components/ui/Toast';
import {
  useBranchChat,
  useChat,
  useChats,
  useCurrentUser,
  useFolders,
  useModels,
  useRateMessage,
  useSwitchBranch,
  useUpdateChatModel,
  useWorkspaces,
} from './hooks/useChatData';
import { useStreamReply } from './hooks/useStreamReply';
import { useTheme } from './hooks/useTheme';
import { ApiError } from './services/apiClient';
import { useUiStore } from './stores/uiStore';
import type { MessageRating } from './types/chat';

function formatQueryError(error: unknown, fallback: string): string | null {
  if (!error) return null;
  if (error instanceof ApiError) return `${error.message} ${error.hint}`;
  return fallback;
}

export function App() {
  const { isDark, toggleTheme } = useTheme();

  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const activeFolderId = useUiStore((s) => s.activeFolderId);
  const activeChatId = useUiStore((s) => s.activeChatId);
  const selectedModelId = useUiStore((s) => s.selectedModelId);
  const searchQuery = useUiStore((s) => s.searchQuery);
  const sidebarCollapsed = useUiStore((s) => s.sidebarCollapsed);
  const mobileSidebarOpen = useUiStore((s) => s.mobileSidebarOpen);
  const editingMessageId = useUiStore((s) => s.editingMessageId);
  const streaming = useUiStore((s) => s.streaming);

  const setActiveWorkspace = useUiStore((s) => s.setActiveWorkspace);
  const setActiveFolder = useUiStore((s) => s.setActiveFolder);
  const setActiveChat = useUiStore((s) => s.setActiveChat);
  const setSelectedModel = useUiStore((s) => s.setSelectedModel);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);
  const toggleSidebarCollapsed = useUiStore((s) => s.toggleSidebarCollapsed);
  const setMobileSidebarOpen = useUiStore((s) => s.setMobileSidebarOpen);
  const setEditingMessageId = useUiStore((s) => s.setEditingMessageId);
  const showToast = useUiStore((s) => s.showToast);

  const userQuery = useCurrentUser();
  const modelsQuery = useModels();
  const workspacesQuery = useWorkspaces();
  const foldersQuery = useFolders(activeWorkspaceId);
  const chatsQuery = useChats(activeWorkspaceId, activeFolderId, searchQuery);
  const activeChatQuery = useChat(activeChatId);

  const updateChatModel = useUpdateChatModel();
  const rateMessage = useRateMessage();
  const switchBranch = useSwitchBranch();
  const branchChat = useBranchChat();

  const { sendMessage, stopStreaming, retryAssistantMessage, editAndResend } = useStreamReply();

  const activeWorkspace = workspacesQuery.data?.find((ws) => ws.id === activeWorkspaceId);
  const activeChat = activeChatQuery.data;
  const models = modelsQuery.data ?? [];

  // Keep model selector synced when switching conversations
  useEffect(() => {
    if (activeChat && activeChat.modelId !== selectedModelId && !streaming) {
      setSelectedModel(activeChat.modelId);
    }
  }, [activeChat, selectedModelId, setSelectedModel, streaming]);

  const handleNewChat = () => {
    if (streaming) stopStreaming();
    setActiveChat(null);
    setMobileSidebarOpen(false);
  };

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    if (activeChat) {
      updateChatModel.mutate(
        { chatId: activeChat.id, modelId },
        {
          onError: (err) => {
            showToast(
              formatQueryError(err, 'Could not change model. Please try again.') ?? '',
              'error',
            );
          },
        },
      );
    }
  };

  const handleCopyMessage = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      showToast('Copied to clipboard.');
    } catch {
      showToast('Clipboard access was blocked. Copy the selected text manually.', 'error');
    }
  };

  const handleRate = (messageId: string, rating: MessageRating) => {
    if (!activeChat) return;
    rateMessage.mutate(
      { chatId: activeChat.id, messageId, rating },
      {
        onSuccess: () => {
          if (rating) showToast('Feedback saved.');
        },
        onError: (err) => {
          showToast(
            formatQueryError(err, 'Could not save feedback. Try again.') ?? '',
            'error',
          );
        },
      },
    );
  };

  const handleSwitchBranch = (targetMessageId: string) => {
    if (!activeChat) return;
    switchBranch.mutate(
      { chatId: activeChat.id, targetMessageId },
      {
        onError: (err) => {
          showToast(
            formatQueryError(err, 'Could not switch branch. Try refreshing.') ?? '',
            'error',
          );
        },
      },
    );
  };

  const handleBranchChat = (upToMessageId: string) => {
    if (!activeChat) return;
    branchChat.mutate(
      { chatId: activeChat.id, upToMessageId },
      {
        onSuccess: (branched) => {
          setActiveChat(branched.id);
          showToast('Created a new branched chat.');
        },
        onError: (err) => {
          showToast(
            formatQueryError(err, 'Could not branch conversation. Try again.') ?? '',
            'error',
          );
        },
      },
    );
  };

  const isStreamingInActiveChat = Boolean(streaming && streaming.chatId === activeChatId);
  const headerTitle = activeChat?.title ?? 'New conversation';

  return (
    <>
      <AppShell
        sidebarCollapsed={sidebarCollapsed}
        mobileSidebarOpen={mobileSidebarOpen}
        onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
        sidebar={
          <Sidebar
            user={userQuery.data}
            workspaces={workspacesQuery.data ?? []}
            activeWorkspaceId={activeWorkspaceId}
            folders={foldersQuery.data ?? []}
            activeFolderId={activeFolderId}
            chats={chatsQuery.data ?? []}
            activeChatId={activeChatId}
            searchQuery={searchQuery}
            isLoadingChats={chatsQuery.isLoading}
            chatsError={formatQueryError(
              chatsQuery.error,
              'Could not load chat history. Retry in a moment.',
            )}
            onRetryChats={() => void chatsQuery.refetch()}
            onNewChat={handleNewChat}
            onSelectWorkspace={(workspaceId) => {
              if (streaming) stopStreaming();
              setActiveWorkspace(workspaceId);
            }}
            onSelectFolder={setActiveFolder}
            onSelectChat={(chatId) => {
              if (streaming && streaming.chatId !== chatId) stopStreaming();
              setActiveChat(chatId);
            }}
            onSearchChange={setSearchQuery}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
        }
      >
        <ChatHeader
          title={headerTitle}
          workspaceName={activeWorkspace?.name ?? 'Workspace'}
          models={models}
          selectedModelId={selectedModelId}
          isDark={isDark}
          sidebarCollapsed={sidebarCollapsed}
          isStreaming={Boolean(streaming)}
          onSelectModel={handleSelectModel}
          onToggleTheme={toggleTheme}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onToggleSidebarCollapsed={toggleSidebarCollapsed}
        />

        {activeChatId === null ? (
          <WelcomeView
            workspaceName={activeWorkspace?.name ?? 'Meridian'}
            onSelectPrompt={(prompt) => void sendMessage(prompt)}
          />
        ) : (
          <MessageList
            chat={activeChat}
            models={models}
            isLoading={activeChatQuery.isLoading}
            errorMessage={formatQueryError(
              activeChatQuery.error,
              'The conversation failed to load. Try selecting another chat or retrying.',
            )}
            onRetryLoad={() => void activeChatQuery.refetch()}
            streamingMessageId={isStreamingInActiveChat ? streaming?.messageId ?? null : null}
            streamingText={isStreamingInActiveChat ? streaming?.content ?? '' : ''}
            editingMessageId={editingMessageId}
            onCopy={(content) => void handleCopyMessage(content)}
            onRetryMessage={(messageId) => {
              if (activeChat) void retryAssistantMessage(activeChat, messageId);
            }}
            onStartEdit={setEditingMessageId}
            onCancelEdit={() => setEditingMessageId(null)}
            onSaveEdit={(messageId, content) => {
              if (activeChat) void editAndResend(activeChat, messageId, content);
            }}
            onBranchChat={handleBranchChat}
            onSwitchBranch={handleSwitchBranch}
            onRate={handleRate}
          />
        )}

        <Composer
          isStreaming={Boolean(streaming)}
          onSend={(text) => void sendMessage(text)}
          onStop={stopStreaming}
        />
      </AppShell>

      <Toast />
    </>
  );
}
