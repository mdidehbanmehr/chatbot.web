import { clsx } from 'clsx';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ChatMessage } from '../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  console.log('message bubble', message);
  const isUser = message.role === 'user';
  const bubbleClass = clsx('bubble', {
    'bubble--user': isUser,
    'bubble--assistant': !isUser,
    'bubble--error': message.status === 'error',
  });

  return (
    <div className={clsx('bubble-row', { 'bubble-row--user': isUser })}>
      {!isUser && <div className="avatar avatar--assistant">AI</div>}
      <div className={bubbleClass}>
        <ReactMarkdown
          className="bubble__content"
          remarkPlugins={[remarkGfm]}
        >
          {message.content || '…'}
        </ReactMarkdown>
        <span className="bubble__meta">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {message.status === 'streaming' && ' · typing'}
          {message.status === 'error' && ' · error'}
        </span>
      </div>
      {isUser && <div className="avatar avatar--user">You</div>}
    </div>
  );
}
