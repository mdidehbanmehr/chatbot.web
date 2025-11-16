interface ChatHeaderProps {
  chatId: string | null;
  isStreaming: boolean;
  onReset: () => void;
}

export function ChatHeader({ chatId, isStreaming, onReset }: ChatHeaderProps) {
  const statusLabel = isStreaming ? 'Responding' : 'Ready';

  return (
    <header className="chat-header">
      <div>
        <h1 className="headline">Chatbot</h1>
      </div>
      <div className="header-panel">
        <div className="status-row">
          <span className={isStreaming ? 'status-dot status-dot--live' : 'status-dot'} />
          <span className="status-label">{statusLabel}</span>
          {chatId && <span className="chip">Chat · {chatId.slice(0, 8)}</span>}
        </div>
        <button type="button" onClick={onReset} disabled={isStreaming} className="btn ghost">
          Reset
        </button>
      </div>
    </header>
  );
}
