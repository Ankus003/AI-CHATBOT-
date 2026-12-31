import { create } from 'zustand';
import type { ThemeMode } from '../types/chat';

interface ToastState {
  id: number;
  message: string;
  tone: 'neutral' | 'error';
}

interface StreamingState {
  chatId: string;
  messageId: string;
  content: string;
}

interface UiState {
  theme: ThemeMode;
  activeWorkspaceId: string;
  activeFolderId: string | null;
  activeChatId: string | null;
  selectedModelId: string;
  searchQuery: string;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  editingMessageId: string | null;
  streaming: StreamingState | null;
  toast: ToastState | null;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveWorkspace: (workspaceId: string) => void;
  setActiveFolder: (folderId: string | null) => void;
  setActiveChat: (chatId: string | null) => void;
  setSelectedModel: (modelId: string) => void;
  setSearchQuery: (query: string) => void;
  toggleSidebarCollapsed: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  setEditingMessageId: (messageId: string | null) => void;
  setStreaming: (streaming: StreamingState | null) => void;
  updateStreamingContent: (content: string) => void;
  showToast: (message: string, tone?: 'neutral' | 'error') => void;
  dismissToast: () => void;
}

function readStoredTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem('meridian-theme');
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // Ignore storage access errors in restricted browsers
  }
  return 'light';
}

export const useUiStore = create<UiState>((set, get) => ({
  theme: typeof window !== 'undefined' ? readStoredTheme() : 'light',
  activeWorkspaceId: 'ws_ops',
  activeFolderId: null,
  activeChatId: 'chat_q4_summary',
  selectedModelId: 'meridian-pro',
  searchQuery: '',
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  editingMessageId: null,
  streaming: null,
  toast: null,

  setTheme: (theme) => {
    try {
      window.localStorage.setItem('meridian-theme', theme);
    } catch {
      // Ignore storage access errors
    }
    set({ theme });
  },

  toggleTheme: () => {
    const current = get().theme;
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isCurrentlyDark = current === 'dark' || (current === 'system' && prefersDark);
    const next: ThemeMode = isCurrentlyDark ? 'light' : 'dark';
    get().setTheme(next);
  },

  setActiveWorkspace: (workspaceId) =>
    set({
      activeWorkspaceId: workspaceId,
      activeFolderId: null,
      activeChatId: null,
      searchQuery: '',
      editingMessageId: null,
    }),

  setActiveFolder: (folderId) => set({ activeFolderId: folderId }),

  setActiveChat: (chatId) =>
    set({
      activeChatId: chatId,
      editingMessageId: null,
      mobileSidebarOpen: false,
    }),

  setSelectedModel: (modelId) => set({ selectedModelId: modelId }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  toggleSidebarCollapsed: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

  setEditingMessageId: (messageId) => set({ editingMessageId: messageId }),

  setStreaming: (streaming) => set({ streaming }),

  updateStreamingContent: (content) =>
    set((s) => (s.streaming ? { streaming: { ...s.streaming, content } } : s)),

  showToast: (message, tone = 'neutral') =>
    set({ toast: { id: Date.now(), message, tone } }),

  dismissToast: () => set({ toast: null }),
}));
