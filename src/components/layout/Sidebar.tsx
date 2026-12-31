import {
  Folder as FolderIcon,
  FolderOpen,
  MessageSquare,
  Pin,
  Plus,
  Search,
  X,
} from 'lucide-react';
import type { ChatSummary, Folder, User, Workspace } from '../../types/chat';
import { cn } from '../../utils/cn';
import { groupChatsByDate } from '../../utils/dateGroups';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { ErrorBanner } from '../ui/ErrorBanner';
import { IconButton } from '../ui/IconButton';
import { Skeleton } from '../ui/Skeleton';

interface SidebarProps {
  user: User | undefined;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  folders: Folder[];
  activeFolderId: string | null;
  chats: ChatSummary[];
  activeChatId: string | null;
  searchQuery: string;
  isLoadingChats: boolean;
  chatsError: string | null;
  onRetryChats: () => void;
  onNewChat: () => void;
  onSelectWorkspace: (workspaceId: string) => void;
  onSelectFolder: (folderId: string | null) => void;
  onSelectChat: (chatId: string) => void;
  onSearchChange: (value: string) => void;
  onCloseMobile?: () => void;
}

export function Sidebar({
  user,
  workspaces,
  activeWorkspaceId,
  folders,
  activeFolderId,
  chats,
  activeChatId,
  searchQuery,
  isLoadingChats,
  chatsError,
  onRetryChats,
  onNewChat,
  onSelectWorkspace,
  onSelectFolder,
  onSelectChat,
  onSearchChange,
  onCloseMobile,
}: SidebarProps) {
  const groups = groupChatsByDate(chats);

  return (
    <aside
      aria-label="Workspace navigation and chat history"
      className="flex h-full w-full flex-col border-r border-border bg-sidebar text-ink"
    >
      {/* Top brand row */}
      <div className="flex h-12 shrink-0 items-center justify-between border-b border-border px-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex h-6 w-6 items-center justify-center rounded bg-accent text-xs font-semibold text-accent-ink"
            aria-hidden="true"
          >
            M
          </span>
          <span className="text-[14px] font-semibold tracking-tight text-ink">Meridian</span>
        </div>

        {onCloseMobile && (
          <IconButton label="Close menu" size="sm" onClick={onCloseMobile} className="lg:hidden">
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        )}
      </div>

      {/* New chat + Search + Workspace */}
      <div className="shrink-0 space-y-2.5 border-b border-border p-3">
        <Button
          variant="primary"
          className="w-full justify-start"
          onClick={onNewChat}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New chat</span>
        </Button>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <label htmlFor="sidebar-search" className="sr-only">
            Search conversations
          </label>
          <input
            id="sidebar-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search chats…"
            className="h-8 w-full rounded-md border border-border bg-bg pr-7 pl-8 text-[12.5px] text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-0.5 text-ink-muted hover:bg-hover hover:text-ink cursor-pointer"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="workspace-select"
            className="mb-1 block text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            Workspace
          </label>
          <select
            id="workspace-select"
            value={activeWorkspaceId}
            onChange={(e) => onSelectWorkspace(e.target.value)}
            className="h-8 w-full rounded-md border border-border bg-bg px-2 text-[12.5px] font-medium text-ink focus:border-accent focus:outline-none cursor-pointer"
          >
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scrollable folders + date-grouped history */}
      <div className="flex-1 overflow-y-auto px-2 py-2.5">
        {folders.length > 0 && (
          <nav aria-label="Folders" className="mb-3">
            <p className="px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted">
              Folders
            </p>
            <ul className="space-y-0.5">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectFolder(null)}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition-colors cursor-pointer',
                    activeFolderId === null
                      ? 'bg-hover font-medium text-ink'
                      : 'text-ink-secondary hover:bg-hover/70 hover:text-ink',
                  )}
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  <span className="truncate">All chats</span>
                </button>
              </li>
              {folders.map((folder) => {
                const isActive = activeFolderId === folder.id;
                const Icon = isActive ? FolderOpen : FolderIcon;
                return (
                  <li key={folder.id}>
                    <button
                      type="button"
                      onClick={() => onSelectFolder(isActive ? null : folder.id)}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition-colors cursor-pointer',
                        isActive
                          ? 'bg-accent-subtle font-medium text-accent'
                          : 'text-ink-secondary hover:bg-hover/70 hover:text-ink',
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{folder.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="border-t border-border/70 pt-2.5">
          {isLoadingChats ? (
            <div className="space-y-2 px-2" aria-busy="true">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-7 w-full" />
              <Skeleton className="h-7 w-full" />
              <Skeleton className="h-7 w-5/6" />
            </div>
          ) : chatsError ? (
            <div className="px-1">
              <ErrorBanner
                title="History unavailable"
                description={chatsError}
                actionLabel="Retry"
                onAction={onRetryChats}
              />
            </div>
          ) : groups.length === 0 ? (
            <div className="px-1">
              <EmptyState
                title={searchQuery ? 'No matching chats' : 'No chats yet'}
                description={
                  searchQuery
                    ? 'Try a different keyword or clear the search filter.'
                    : 'Start a new conversation to draft, analyse, or summarise work.'
                }
                action={
                  searchQuery ? (
                    <Button size="sm" variant="secondary" onClick={() => onSearchChange('')}>
                      Clear search
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <nav aria-label="Chat history" className="space-y-3">
              {groups.map((group) => (
                <section key={group.label}>
                  <h2 className="flex items-center gap-1 px-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted">
                    {group.label === 'Pinned' && (
                      <Pin className="h-2.5 w-2.5 text-accent" aria-hidden="true" />
                    )}
                    <span>{group.label}</span>
                  </h2>
                  <ul className="space-y-0.5">
                    {group.chats.map((chat) => {
                      const isActive = chat.id === activeChatId;
                      return (
                        <li key={chat.id}>
                          <button
                            type="button"
                            onClick={() => onSelectChat(chat.id)}
                            aria-current={isActive ? 'page' : undefined}
                            className={cn(
                              'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12.5px] transition-colors cursor-pointer',
                              isActive
                                ? 'bg-accent-subtle font-medium text-accent'
                                : 'text-ink-secondary hover:bg-hover/80 hover:text-ink',
                            )}
                          >
                            <span className="truncate">{chat.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </nav>
          )}
        </div>
      </div>

      {/* Profile footer */}
      <div className="shrink-0 border-t border-border p-3">
        {user ? (
          <div className="flex items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-subtle text-xs font-semibold text-accent"
            >
              {user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[12.5px] font-medium text-ink">{user.name}</p>
                <span className="rounded border border-border bg-bg px-1 py-0.2 text-[9.5px] font-medium uppercase tracking-wide text-ink-muted">
                  {user.role}
                </span>
              </div>
              <p className="truncate text-[11px] text-ink-muted">{user.title}</p>
            </div>
          </div>
        ) : (
          <Skeleton className="h-8 w-full" />
        )}
      </div>
    </aside>
  );
}
