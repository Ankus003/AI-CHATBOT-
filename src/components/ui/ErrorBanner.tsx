import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

interface ErrorBannerProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ErrorBanner({ title, description, actionLabel, onAction }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-md border border-danger/25 bg-danger-subtle px-3 py-2.5 text-left"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium text-danger">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">{description}</p>
        {actionLabel && onAction && (
          <div className="mt-2">
            <Button size="sm" variant="secondary" onClick={onAction}>
              {actionLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
