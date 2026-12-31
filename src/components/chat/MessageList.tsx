import { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { getActiveThread, getBranchInfo } from '../../services/chatService';
import type { Chat, MessageRating, ModelOption } from '../../types/chat';
import { ErrorBanner } from '../ui/ErrorBanner';
import { Skeleton } from '../ui/Skeleton';
import { MessageItem } from './MessageItem';

interface MessageListProps {
  chat: Chat | undefined;
  models: ModelOption[];
  isLoading: boolean;
  errorMessage: string | null;
  onRetryLoad: () => void;
  streamingMessageId: string | null;
  streamingText: string;
  editingMessageId: string | null;
  onCopy: (content: string) => void;
  onRetryMessage: (messageId: string) => void;
  onStartEdit: (messageId: string) => void;
  onCancelEdit: () => void;
  onSaveEdit: (messageId: string, content: string) => void;
  onBranchChat: (messageId: string) => void;
  onSwitchBranch: (messageId: string) => void;
  onRate: (messageId: string, rating: MessageRating) => void;
}

export function MessageList({
  chat,
  models,
  isLoading,
  errorMessage,
  onRetryLoad,
  streamingMessageId,
  streamingText,
  editingMessageId,
  onCopy,
  onRetryMessage,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onBranchChat,
  onSwitchBranch,
  onRate,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinnedToBottomRef = useRef(true);
  const [showJumpButton, setShowJumpButton] = useState(false);

  const thread = chat ? getActiveThread(chat) : [];
  const modelMap = new Map(models.map((m) => [m.id, m.name]));

  const scrollToBottom = (behavior: ScrollBehavior = 'auto') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    pinnedToBottomRef.current = true;
    setShowJumpButton(false);
  };

  useEffect(() => {
    if (pinnedToBottomRef.current) {
      scrollToBottom('auto');
    }
  }, [thread.length, streamingText, chat?.id]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    const isNearBottom = distance < 96;
    pinnedToBottomRef.current = isNearBottom;
    setShowJumpButton(!isNearBottom);
  };

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6" aria-busy="true">
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-14 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex flex-1 items-start justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg">
          <ErrorBanner
            title="Could not load conversation"
            description={errorMessage}
            actionLabel="Try again"
            onAction={onRetryLoad}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 overflow-hidden">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto px-4 py-4 sm:px-6"
      >
        <div className="mx-auto max-w-3xl">
          {chat &&
            thread.map((message) => {
              const isStreaming = streamingMessageId === message.id;
              const branchInfo = getBranchInfo(chat.messages, message.id);
              return (
                <MessageItem
                  key={message.id}
                  message={message}
                  modelName={message.modelId ? modelMap.get(message.modelId) : undefined}
                  branchInfo={branchInfo}
                  isStreaming={isStreaming}
                  streamingText={isStreaming ? streamingText : undefined}
                  isEditing={editingMessageId === message.id}
                  disableActions={Boolean(streamingMessageId)}
                  onCopy={onCopy}
                  onRetry={() => onRetryMessage(message.id)}
                  onStartEdit={() => onStartEdit(message.id)}
                  onCancelEdit={onCancelEdit}
                  onSaveEdit={(content) => onSaveEdit(message.id, content)}
                  onBranchChat={() => onBranchChat(message.id)}
                  onSwitchBranch={onSwitchBranch}
                  onRate={(rating) => onRate(message.id, rating)}
                />
              );
            })}
        </div>
      </div>

      {showJumpButton && (
        <div className="pointer-events-none absolute right-0 bottom-3 left-0 flex justify-center">
          <button
            type="button"
            onClick={() => scrollToBottom('smooth')}
            aria-label="Scroll to latest message"
            className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-border bg-bg px-3 py-1 text-xs font-medium text-ink shadow-sm hover:bg-hover cursor-pointer"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Latest</span>
          </button>
        </div>
      )}
    </div>
  );
}
