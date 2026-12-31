import { useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { useUiStore } from '../../stores/uiStore';
import { cn } from '../../utils/cn';

export function Toast() {
  const toast = useUiStore((s) => s.toast);
  const dismissToast = useUiStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(dismissToast, toast.tone === 'error' ? 5000 : 2800);
    return () => window.clearTimeout(timer);
  }, [toast, dismissToast]);

  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex justify-end"
    >
      <div
        className={cn(
          'pointer-events-auto flex max-w-sm items-start gap-2 rounded-md border px-3 py-2 text-[13px] shadow-sm',
          isError
            ? 'border-danger/30 bg-danger-subtle text-danger'
            : 'border-border bg-bg text-ink',
        )}
      >
        {isError ? (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        )}
        <span className="leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="ml-1 rounded p-0.5 text-ink-muted hover:bg-hover hover:text-ink cursor-pointer"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
