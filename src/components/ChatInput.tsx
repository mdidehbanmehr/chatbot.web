import { KeyboardEvent, MouseEvent, useState } from 'react';

interface ChatInputProps {
  onSend: (message: string) => Promise<void> | void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled = false }: ChatInputProps) {
  const [value, setValue] = useState('');

  const dispatchMessage = async () => {
    if (!value.trim() || disabled) return;
    await onSend(value.trim());
    setValue('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void dispatchMessage();
    }
  };

  const handleClick = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    await dispatchMessage();
  };

  return (
    <div className="chat-input">
      <textarea
        placeholder="Ask anything…"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        disabled={disabled}
        onKeyDown={handleKeyDown}
      />
      <button type="button" onClick={handleClick} disabled={disabled || !value.trim()}>
        Send
      </button>
    </div>
  );
}
