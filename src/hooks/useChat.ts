import { useCallback, useMemo, useRef, useState } from 'react';
import { chatWithAssistant } from '../services/chatService';
import type { ChatMessage } from '../types/chat';

const createId = () => crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatId, setChatId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const lastPromptRef = useRef('');

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isStreaming) {
      return;
    }

    setError(null);
    setIsStreaming(true);
    lastPromptRef.current = content;

    const userMessage: ChatMessage = {
      id: createId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
      status: 'complete',
    };

    const assistantMessage: ChatMessage = {
      id: createId(),
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      status: 'streaming',
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);

    const controller = new AbortController();
    controllerRef.current = controller;

    try {
      await chatWithAssistant({
        prompt: content,
        chatId,
        signal: controller.signal,
        onChatId: (id) => setChatId(id),
        onToken: (token) => {
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantMessage.id
                ? {
                    ...message,
                    content: message.content + token,
                  }
                : message,
            ),
          );
        },
        onComplete: () => {
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantMessage.id
                ? {
                    ...message,
                    status: 'complete',
                  }
                : message,
            ),
          );
          setIsStreaming(false);
        },
        onError: (err) => {
          setMessages((prev) =>
            prev.map((message) =>
              message.id === assistantMessage.id
                ? {
                    ...message,
                    status: 'error',
                  }
                : message,
            ),
          );
          setIsStreaming(false);
          setError(err.message);
        },
      });
    } catch (err) {
      setError((err as Error).message);
      setIsStreaming(false);
    } finally {
      controllerRef.current = null;
    }
  }, [chatId, isStreaming]);

  const resetConversation = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setMessages([]);
    setChatId(null);
    setIsStreaming(false);
    setError(null);
    lastPromptRef.current = '';
  }, []);

  const retryLastPrompt = useCallback(() => {
    if (!lastPromptRef.current || isStreaming) return;
    void sendMessage(lastPromptRef.current);
  }, [sendMessage, isStreaming]);

  const state = useMemo(
    () => ({
      messages,
      isStreaming,
      error,
      canSend: !isStreaming,
    }),
    [messages, isStreaming, error],
  );

  return {
    ...state,
    chatId,
    sendMessage,
    resetConversation,
    retryLastPrompt,
  };
}
