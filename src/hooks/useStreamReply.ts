import { useCallback, useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../services/apiClient';
import { chatService, getActiveThread } from '../services/chatService';
import { streamSimulatedReply } from '../services/streamService';
import { useUiStore } from '../stores/uiStore';
import type { Chat } from '../types/chat';
import { chatKeys } from './useChatData';

export function useStreamReply() {
  const queryClient = useQueryClient();
  const abortRef = useRef<AbortController | null>(null);

  const setActiveChat = useUiStore((s) => s.setActiveChat);
  const setStreaming = useUiStore((s) => s.setStreaming);
  const updateStreamingContent = useUiStore((s) => s.updateStreamingContent);
  const setEditingMessageId = useUiStore((s) => s.setEditingMessageId);
  const showToast = useUiStore((s) => s.showToast);

  // Abort any in-flight stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const syncChat = useCallback(
    (chat: Chat) => {
      queryClient.setQueryData(chatKeys.chat(chat.id), chat);
      void queryClient.invalidateQueries({ queryKey: chatKeys.chatsPrefix() });
    },
    [queryClient],
  );

  const stopStreaming = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  const runAssistantStream = useCallback(
    async (chatId: string, parentUserMessageId: string, promptText: string, modelId: string) => {
      stopStreaming();
      const controller = new AbortController();
      abortRef.current = controller;

      const { chat: withPlaceholder, message: assistantMsg } = await chatService.appendMessage({
        chatId,
        parentId: parentUserMessageId,
        role: 'assistant',
        content: '',
        modelId,
      });
      syncChat(withPlaceholder);
      setStreaming({ chatId, messageId: assistantMsg.id, content: '' });

      let latestText = '';
      try {
        latestText = await streamSimulatedReply({
          prompt: promptText,
          modelId,
          signal: controller.signal,
          onChunk: (fullText) => {
            latestText = fullText;
            updateStreamingContent(fullText);
          },
        });

        const finalized = await chatService.updateMessageContent({
          chatId,
          messageId: assistantMsg.id,
          content: latestText,
          isStopped: false,
        });
        syncChat(finalized);
      } catch (err) {
        if (err instanceof ApiError && err.code === 'ABORTED') {
          const stopped = await chatService.updateMessageContent({
            chatId,
            messageId: assistantMsg.id,
            content: latestText,
            isStopped: true,
          });
          syncChat(stopped);
          showToast('Reply stopped.');
        } else {
          const errorText =
            err instanceof ApiError
              ? `${err.message} ${err.hint}`
              : 'Something went wrong while generating the reply. Try retrying the message.';
          const errored = await chatService.updateMessageContent({
            chatId,
            messageId: assistantMsg.id,
            content: latestText,
            error: errorText,
          });
          syncChat(errored);
          showToast('Failed to complete reply.', 'error');
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
        setStreaming(null);
      }
    },
    [setStreaming, showToast, stopStreaming, syncChat, updateStreamingContent],
  );

  const sendMessage = useCallback(
    async (rawPrompt: string) => {
      const prompt = rawPrompt.trim();
      if (!prompt) return;

      const state = useUiStore.getState();
      const modelId = state.selectedModelId;
      let targetChatId = state.activeChatId;

      try {
        let parentId: string | null = null;
        if (!targetChatId) {
          const created = await chatService.createChat({
            workspaceId: state.activeWorkspaceId,
            folderId: state.activeFolderId,
            modelId,
            initialPrompt: prompt,
          });
          targetChatId = created.id;
          syncChat(created);
          setActiveChat(created.id);
        } else {
          const existing = await chatService.getChat(targetChatId);
          const thread = getActiveThread(existing);
          parentId = thread[thread.length - 1]?.id ?? null;
        }

        const { chat: withUser, message: userMsg } = await chatService.appendMessage({
          chatId: targetChatId,
          parentId,
          role: 'user',
          content: prompt,
        });
        syncChat(withUser);

        await runAssistantStream(targetChatId, userMsg.id, prompt, modelId);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `${err.message} ${err.hint}`
            : 'Unable to send your message. Check your connection and try again.';
        showToast(message, 'error');
      }
    },
    [runAssistantStream, setActiveChat, showToast, syncChat],
  );

  const retryAssistantMessage = useCallback(
    async (chat: Chat, assistantMessageId: string) => {
      const assistantMsg = chat.messages.find((m) => m.id === assistantMessageId);
      if (!assistantMsg || assistantMsg.role !== 'assistant' || !assistantMsg.parentId) return;
      const parentUserMsg = chat.messages.find((m) => m.id === assistantMsg.parentId);
      if (!parentUserMsg) return;

      const modelId = useUiStore.getState().selectedModelId;
      try {
        await runAssistantStream(chat.id, parentUserMsg.id, parentUserMsg.content, modelId);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `${err.message} ${err.hint}`
            : 'Could not regenerate the reply. Please try again.';
        showToast(message, 'error');
      }
    },
    [runAssistantStream, showToast],
  );

  const editAndResend = useCallback(
    async (chat: Chat, originalUserMessageId: string, updatedContent: string) => {
      const trimmed = updatedContent.trim();
      if (!trimmed) return;
      const original = chat.messages.find((m) => m.id === originalUserMessageId);
      if (!original || original.role !== 'user') return;

      const modelId = useUiStore.getState().selectedModelId;
      setEditingMessageId(null);

      try {
        const { chat: withBranch, message: newUserMsg } = await chatService.appendMessage({
          chatId: chat.id,
          parentId: original.parentId,
          role: 'user',
          content: trimmed,
          editedFromId: original.id,
        });
        syncChat(withBranch);
        await runAssistantStream(chat.id, newUserMsg.id, trimmed, modelId);
      } catch (err) {
        const message =
          err instanceof ApiError
            ? `${err.message} ${err.hint}`
            : 'Could not resend the edited message. Try again.';
        showToast(message, 'error');
      }
    },
    [runAssistantStream, setEditingMessageId, showToast, syncChat],
  );

  return {
    sendMessage,
    stopStreaming,
    retryAssistantMessage,
    editAndResend,
  };
}
