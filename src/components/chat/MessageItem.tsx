import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Square } from 'lucide-react';
import type { Message, MessageBranchInfo, MessageRating } from '../../types/chat';
import { formatMessageTime } from '../../utils/dateGroups';
import { Button } from '../ui/Button';
import { ErrorBanner } from '../ui/ErrorBanner';
import { MarkdownContent } from './MarkdownContent';
import { MessageActions } from './MessageActions';

interface MessageItemProps {
  message: Message;
  modelName?: string;
  branchInfo: MessageBranchInfo;
  isStreaming: boolean;
  streamingText?: string;
  isEditing: boolean;
  disableActions: boolean;
  onCopy: (content: string) => void;
  onRetry: () => void;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onSaveEdit: (updatedContent: string) => void;
  onBranchChat: () => void;
  onSwitchBranch: (targetMessageId: string) => void;
  onRate: (rating: MessageRating) => void;
}

export function MessageItem({
  message,
  modelName,
  branchInfo,
  isStreaming,
  streamingText,
  isEditing,
  disableActions,
  onCopy,
  onRetry,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onBranchChat,
  onSwitchBranch,
  onRate,
}: MessageItemProps) {
  const [draft, setDraft] = useState(message.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing) {
      setDraft(message.content);
      window.setTimeout(() => {
        const el = textareaRef.current;
        if (el) {
          el.focus();
          el.style.height = 'auto';
          el.style.height = `${Math.min(el.scrollHeight, 260)}px`;
        }
      }, 0);
    }
  }, [isEditing, message.content]);

  const handleDraftChange = (value: string) => {
    setDraft(value);
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${Math.min(el.scrollHeight, 260)}px`;
    }
  };

  const renderedContent = isStreaming ? (streamingText ?? '') : message.content;

  const canPrevBranch = branchInfo.activeIndex > 0;
  const canNextBranch = branchInfo.activeIndex < branchInfo.total - 1;

  const branchSwitcher =
    branchInfo.total > 1 ? (
      <div
        className="inline-flex items-center gap-0.5 rounded border border-border bg-bg px-1 py-0.5 font-mono text-[11px] text-ink-secondary"
        aria-label={`Version ${branchInfo.activeIndex + 1} of ${branchInfo.total}`}
      >
        <button
          type="button"
          disabled={!canPrevBranch || disableActions}
          aria-label="Previous version"
          onClick={() => {
            const targetId = branchInfo.siblingIds[branchInfo.activeIndex - 1];
            if (targetId) onSwitchBranch(targetId);
          }}
          className="rounded p-0.5 hover:bg-hover disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-3 w-3" aria-hidden="true" />
        </button>
        <span className="px-1">
          {branchInfo.activeIndex + 1}/{branchInfo.total}
        </span>
        <button
          type="button"
          disabled={!canNextBranch || disableActions}
          aria-label="Next version"
          onClick={() => {
            const targetId = branchInfo.siblingIds[branchInfo.activeIndex + 1];
            if (targetId) onSwitchBranch(targetId);
          }}
          className="rounded p-0.5 hover:bg-hover disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronRight className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    ) : null;

  if (message.role === 'user') {
    return (
      <article className="group py-3" aria-label="Your message">
        <div className="mb-1 flex items-center gap-2 text-[11px] text-ink-muted">
          <span className="font-semibold text-ink-secondary">You</span>
          <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt)}</time>
        </div>

        {isEditing ? (
          <div className="rounded-md border border-accent bg-bubble p-3">
            <label htmlFor={`edit-${message.id}`} className="sr-only">
              Edit message
            </label>
            <textarea
              ref={textareaRef}
              id={`edit-${message.id}`}
              value={draft}
              onChange={(e) => handleDraftChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  onCancelEdit();
                } else if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (draft.trim()) onSaveEdit(draft);
                }
              }}
              className="w-full resize-none bg-transparent text-[15px] leading-relaxed text-ink focus:outline-none"
              rows={2}
            />
            <div className="mt-2.5 flex items-center justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={onCancelEdit}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="primary"
                disabled={!draft.trim()}
                onClick={() => onSaveEdit(draft)}
              >
                Save &amp; resend
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-border/80 bg-bubble px-3.5 py-2.5">
            <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-ink">
              {message.content}
            </p>
          </div>
        )}

        {!isEditing && (
          <div className="mt-1.5 flex items-center gap-2 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            {branchSwitcher}
            <MessageActions
              message={message}
              disabled={disableActions}
              onCopy={onCopy}
              onEdit={onStartEdit}
              onBranch={onBranchChat}
            />
          </div>
        )}
      </article>
    );
  }

  return (
    <article className="group border-b border-border/50 py-4 last:border-b-0" aria-label="Assistant reply">
      <div className="mb-1.5 flex items-center gap-2 text-[11px] text-ink-muted">
        <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-accent text-[10px] font-semibold text-accent-ink">
          M
        </span>
        <span className="font-semibold text-ink-secondary">{modelName ?? 'Meridian'}</span>
        <time dateTime={message.createdAt}>{formatMessageTime(message.createdAt)}</time>
        {message.isStopped && !isStreaming && (
          <span className="inline-flex items-center gap-1 rounded bg-elevated px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary">
            <Square className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            Stopped
          </span>
        )}
      </div>

      {/* Assistant messages sit flat on the background — no bubble */}
      <div className="pl-0">
        {isStreaming && !renderedContent ? (
          <div className="flex items-center gap-2 py-1 text-[13px] text-ink-muted">
            <span className="streaming-cursor" aria-hidden="true" />
            <span>Drafting reply…</span>
          </div>
        ) : (
          renderedContent && (
            <MarkdownContent content={renderedContent} isStreaming={isStreaming} />
          )
        )}

        {message.error && !isStreaming && (
          <div className="mt-3">
            <ErrorBanner
              title="Reply did not finish"
              description={message.error}
              actionLabel="Retry reply"
              onAction={onRetry}
            />
          </div>
        )}
      </div>

      {!isStreaming && (
        <div className="mt-2 flex items-center gap-2">
          {branchSwitcher}
          <MessageActions
            message={message}
            disabled={disableActions}
            onCopy={onCopy}
            onRetry={onRetry}
            onBranch={onBranchChat}
            onRate={onRate}
          />
        </div>
      )}
    </article>
  );
}
