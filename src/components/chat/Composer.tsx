import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';

interface ComposerProps {
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  placeholder?: string;
}

const MAX_LENGTH = 8000;

export function Composer({
  isStreaming,
  onSend,
  onStop,
  placeholder = 'Ask a question, draft an email, or paste notes to summarise…',
}: ComposerProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  const submit = () => {
    if (isStreaming) return;
    const trimmed = value.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <div className="shrink-0 border-t border-border bg-bg px-3 py-3 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-lg border border-border bg-bg transition-colors focus-within:border-accent">
          <label htmlFor="chat-composer" className="sr-only">
            Message Meridian
          </label>
          <textarea
            ref={textareaRef}
            id="chat-composer"
            value={value}
            maxLength={MAX_LENGTH}
            rows={1}
            placeholder={placeholder}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit();
              }
            }}
            className="block max-h-[220px] min-h-[44px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-[14.5px] leading-relaxed text-ink placeholder:text-ink-muted focus:outline-none"
          />

          <div className="flex items-center justify-between gap-2 px-2.5 pt-1 pb-2">
            <p className="text-[11px] text-ink-muted">
              <kbd className="rounded border border-border bg-elevated px-1 py-0.5 font-mono text-[10px]">
                Enter
              </kbd>{' '}
              to send ·{' '}
              <kbd className="rounded border border-border bg-elevated px-1 py-0.5 font-mono text-[10px]">
                Shift+Enter
              </kbd>{' '}
              for new line
            </p>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generating reply"
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-elevated px-3 text-xs font-medium text-ink hover:bg-hover cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={submit}
                disabled={!value.trim()}
                aria-label="Send message"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-accent text-accent-ink transition-colors hover:bg-accent-hover disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <p className="mt-1.5 text-[11px] text-ink-muted">
          Running with local mock data and simulated streaming. Review drafted content before sharing externally.
        </p>
      </div>
    </div>
  );
}
