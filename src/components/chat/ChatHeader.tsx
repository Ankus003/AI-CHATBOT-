import { Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react';
import type { ModelOption } from '../../types/chat';
import { IconButton } from '../ui/IconButton';
import { ModelSelector } from './ModelSelector';

interface ChatHeaderProps {
  title: string;
  workspaceName: string;
  models: ModelOption[];
  selectedModelId: string;
  isDark: boolean;
  sidebarCollapsed: boolean;
  isStreaming: boolean;
  onSelectModel: (modelId: string) => void;
  onToggleTheme: () => void;
  onOpenMobileSidebar: () => void;
  onToggleSidebarCollapsed: () => void;
}

export function ChatHeader({
  title,
  workspaceName,
  models,
  selectedModelId,
  isDark,
  sidebarCollapsed,
  isStreaming,
  onSelectModel,
  onToggleTheme,
  onOpenMobileSidebar,
  onToggleSidebarCollapsed,
}: ChatHeaderProps) {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border bg-bg px-3 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <IconButton
          label="Open navigation menu"
          onClick={onOpenMobileSidebar}
          className="lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </IconButton>

        <IconButton
          label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={onToggleSidebarCollapsed}
          className="hidden lg:inline-flex"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </IconButton>

        <div className="min-w-0">
          <h1 className="truncate text-[13.5px] font-semibold leading-tight text-ink">
            {title}
          </h1>
          <p className="truncate text-[11px] leading-tight text-ink-muted">{workspaceName}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <ModelSelector
          models={models}
          selectedModelId={selectedModelId}
          onSelect={onSelectModel}
          disabled={isStreaming}
        />
        <IconButton
          label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={onToggleTheme}
        >
          {isDark ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </IconButton>
      </div>
    </header>
  );
}
