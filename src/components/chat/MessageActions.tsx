import {
  Check,
  Copy,
  GitBranch,
  Pencil,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useState } from 'react';
import type { Message, MessageRating } from '../../types/chat';
import { IconButton } from '../ui/IconButton';

interface MessageActionsProps {
  message: Message;
  disabled?: boolean;
  onCopy: (content: string) => void;
  onRetry?: () => void;
  onEdit?: () => void;
  onBranch?: () => void;
  onRate?: (rating: MessageRating) => void;
}

export function MessageActions({
  message,
  disabled = false,
  onCopy,
  onRetry,
  onEdit,
  onBranch,
  onRate,
}: MessageActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy(message.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex items-center gap-0.5 text-ink-muted">
      <IconButton
        size="sm"
        label={copied ? 'Copied message' : 'Copy message'}
        onClick={handleCopy}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </IconButton>

      {message.role === 'user' && onEdit && (
        <IconButton
          size="sm"
          label="Edit and resend"
          disabled={disabled}
          onClick={onEdit}
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        </IconButton>
      )}

      {message.role === 'assistant' && onRetry && (
        <IconButton
          size="sm"
          label="Retry reply"
          disabled={disabled}
          onClick={onRetry}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </IconButton>
      )}

      {onBranch && (
        <IconButton
          size="sm"
          label="Branch into new chat"
          disabled={disabled}
          onClick={onBranch}
        >
          <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
        </IconButton>
      )}

      {message.role === 'assistant' && onRate && (
        <>
          <IconButton
            size="sm"
            label="Helpful reply"
            active={message.rating === 'up'}
            disabled={disabled}
            onClick={() => onRate(message.rating === 'up' ? null : 'up')}
          >
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
          <IconButton
            size="sm"
            label="Unhelpful reply"
            active={message.rating === 'down'}
            disabled={disabled}
            onClick={() => onRate(message.rating === 'down' ? null : 'down')}
          >
            <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
          </IconButton>
        </>
      )}
    </div>
  );
}
