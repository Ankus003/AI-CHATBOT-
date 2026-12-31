import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-start justify-center gap-2 rounded-md border border-dashed border-border px-4 py-5 text-left',
        className,
      )}
    >
      {icon && <div className="text-ink-muted">{icon}</div>}
      <p className="text-[13px] font-medium text-ink">{title}</p>
      <p className="text-xs leading-relaxed text-ink-secondary">{description}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
