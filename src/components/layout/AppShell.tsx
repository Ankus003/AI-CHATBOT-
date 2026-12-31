import { useEffect, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface AppShellProps {
  sidebar: ReactNode;
  children: ReactNode;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  onCloseMobileSidebar: () => void;
}

export function AppShell({
  sidebar,
  children,
  sidebarCollapsed,
  mobileSidebarOpen,
  onCloseMobileSidebar,
}: AppShellProps) {
  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobileSidebar();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileSidebarOpen, onCloseMobileSidebar]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg text-ink">
      {/* Desktop sidebar */}
      <div
        className={cn(
          'hidden h-full shrink-0 overflow-hidden transition-[width] duration-150 lg:block',
          sidebarCollapsed ? 'w-0' : 'w-[268px]',
        )}
      >
        <div className="h-full w-[268px]">{sidebar}</div>
      </div>

      {/* Mobile slide-over drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation sidebar"
        >
          <div
            className="fixed inset-0 bg-black/35"
            aria-hidden="true"
            onClick={onCloseMobileSidebar}
          />
          <div className="relative z-10 h-full w-[280px] max-w-[85vw] shadow-xl">
            {sidebar}
          </div>
        </div>
      )}

      {/* Main chat column */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-bg">
        {children}
      </main>
    </div>
  );
}
