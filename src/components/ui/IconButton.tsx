import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  active?: boolean;
  size?: 'sm' | 'md';
  children: ReactNode;
}

export function IconButton({
  label,
  active = false,
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={active ? true : undefined}
      className={cn(
        'inline-flex items-center justify-center rounded-md transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed',
        size === 'sm' ? 'h-7 w-7' : 'h-8 w-8',
        active
          ? 'bg-accent-subtle text-accent'
          : 'text-ink-secondary hover:bg-hover hover:text-ink',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
