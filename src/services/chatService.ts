import type { ChatRequestBody } from '../types/chat';

type EventName = 'chat_id' | 'token' | 'end';

export interface ChatCallbacks {
  onChatId?: (id: string) => void;
  onToken?: (token: string) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

export interface ChatWithAssistantOptions extends ChatCallbacks {
  prompt: string;
  chatId?: string | null;
  baseUrl?: string;
  signal?: AbortSignal;
}

interface ParsedEvent {
  event?: EventName;
  data?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const decoder = new TextDecoder('utf-8');

export async function chatWithAssistant(options: ChatWithAssistantOptions): Promise<void> {
  const { prompt, chatId, baseUrl = API_BASE_URL, signal, onChatId, onToken, onComplete, onError } = options;

  try {
    const response = await fetch(`${baseUrl}/api/v1/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
      },
      body: JSON.stringify(createRequestBody(prompt, chatId)),
      signal,
    });

    if (!response.ok || !response.body) {
      throw new Error(`Chat request failed (${response.status})`);
    }

    const reader = response.body.getReader();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = processBuffer(buffer, (event) => {
        if (!event.event || event.data === undefined) return;
        if (event.event === 'chat_id') {
          onChatId?.(event.data);
        }
        if (event.event === 'token') {
          onToken?.(event.data);
        }
        if (event.event === 'end') {
          onComplete?.();
        }
      });
    }

    if (buffer.trim().length > 0) {
      processBuffer(`${buffer}\n\n`, (event) => {
        if (event.event === 'end') {
          onComplete?.();
        }
      });
    }
  } catch (error) {
    if ((error as DOMException).name === 'AbortError') {
      return;
    }
    onError?.(error as Error);
    throw error;
  }
}

function createRequestBody(prompt: string, chatId?: string | null): ChatRequestBody {
  return {
    prompt,
    chat_id: chatId ?? null,
  };
}

function processBuffer(buffer: string, onEvent: (event: ParsedEvent) => void): string {
  let working = buffer.replace(/\r/g, '');
  const delimiter = '\n\n';

  while (true) {
    const index = working.indexOf(delimiter);
    if (index === -1) {
      break;
    }

    const rawEvent = working.slice(0, index);
    working = working.slice(index + delimiter.length);
    const event = parseEvent(rawEvent);
    if (event.event && event.data !== undefined) {
      onEvent(event);
    }
  }

  return working;
}

function parseEvent(raw: string): ParsedEvent {
  const event: ParsedEvent = {};
  const lines = raw.split(/\r?\n/);

  lines.forEach((line) => {
    if (line.startsWith('event:')) {
      event.event = line.replace('event:', '').trim() as EventName;
    } else if (line.startsWith('data:')) {
      let data = line.slice(5);
      if (data.startsWith(' ')) {
        data = data.slice(1);
      }
      event.data = event.data ? `${event.data}\n${data}` : data;
    }
  });

  return event;
}
