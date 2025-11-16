export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
  status?: 'streaming' | 'complete' | 'error';
}

export interface ChatRequestBody {
  prompt: string;
  chat_id?: string | null;
}
