import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatService } from '../services/chatService';
import type { Chat, MessageRating } from '../types/chat';

export const chatKeys = {
  all: ['meridian'] as const,
  user: () => [...chatKeys.all, 'user'] as const,
  models: () => [...chatKeys.all, 'models'] as const,
  workspaces: () => [...chatKeys.all, 'workspaces'] as const,
  folders: (workspaceId: string) => [...chatKeys.all, 'folders', workspaceId] as const,
  chats: (workspaceId: string, folderId: string | null, search: string) =>
    [...chatKeys.all, 'chats', workspaceId, folderId ?? 'all', search] as const,
  chatsPrefix: () => [...chatKeys.all, 'chats'] as const,
  chat: (chatId: string) => [...chatKeys.all, 'chat', chatId] as const,
};

export function useCurrentUser() {
  return useQuery({
    queryKey: chatKeys.user(),
    queryFn: () => chatService.getCurrentUser(),
    staleTime: Infinity,
  });
}

export function useModels() {
  return useQuery({
    queryKey: chatKeys.models(),
    queryFn: () => chatService.listModels(),
    staleTime: Infinity,
  });
}

export function useWorkspaces() {
  return useQuery({
    queryKey: chatKeys.workspaces(),
    queryFn: () => chatService.listWorkspaces(),
    staleTime: 60_000,
  });
}

export function useFolders(workspaceId: string) {
  return useQuery({
    queryKey: chatKeys.folders(workspaceId),
    queryFn: () => chatService.listFolders(workspaceId),
    enabled: Boolean(workspaceId),
  });
}

export function useChats(workspaceId: string, folderId: string | null, search: string) {
  return useQuery({
    queryKey: chatKeys.chats(workspaceId, folderId, search),
    queryFn: () => chatService.listChats({ workspaceId, folderId, search }),
    enabled: Boolean(workspaceId),
  });
}

export function useChat(chatId: string | null) {
  return useQuery({
    queryKey: chatId ? chatKeys.chat(chatId) : [...chatKeys.all, 'chat', 'none'],
    queryFn: () => chatService.getChat(chatId!),
    enabled: Boolean(chatId),
    retry: false,
  });
}

export function useUpdateChatModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ chatId, modelId }: { chatId: string; modelId: string }) =>
      chatService.updateChatModel(chatId, modelId),
    onSuccess: (updated: Chat) => {
      queryClient.setQueryData(chatKeys.chat(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: chatKeys.chatsPrefix() });
    },
  });
}

export function useRateMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { chatId: string; messageId: string; rating: MessageRating }) =>
      chatService.rateMessage(input),
    onSuccess: (updated: Chat) => {
      queryClient.setQueryData(chatKeys.chat(updated.id), updated);
    },
  });
}

export function useSwitchBranch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ chatId, targetMessageId }: { chatId: string; targetMessageId: string }) =>
      chatService.switchBranch(chatId, targetMessageId),
    onSuccess: (updated: Chat) => {
      queryClient.setQueryData(chatKeys.chat(updated.id), updated);
    },
  });
}

export function useBranchChat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ chatId, upToMessageId }: { chatId: string; upToMessageId: string }) =>
      chatService.branchChatFromMessage(chatId, upToMessageId),
    onSuccess: (branched: Chat) => {
      queryClient.setQueryData(chatKeys.chat(branched.id), branched);
      void queryClient.invalidateQueries({ queryKey: chatKeys.chatsPrefix() });
    },
  });
}
