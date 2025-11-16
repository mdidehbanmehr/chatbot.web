import { useEffect } from "react";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { ChatMessages } from "./components/ChatMessages";
import { Toast } from "./components/Toast";
import { useChat } from "./hooks/useChat";

import "./styles/global.css";

export function App() {
  const {
    messages,
    chatId,
    sendMessage,
    resetConversation,
    isStreaming,
    error,
    retryLastPrompt,
  } = useChat();

  useEffect(() => {
    const preventExternalSubmit = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };

    document.addEventListener("submit", preventExternalSubmit, true);
    return () => {
      document.removeEventListener("submit", preventExternalSubmit, true);
    };
  }, []);

  return (
    <div className="app-frame">
      <div className="app-backdrop app-backdrop--one" />
      <div className="app-backdrop app-backdrop--two" />
      <section className="app-content">
        <ChatHeader
          chatId={chatId}
          isStreaming={isStreaming}
          onReset={resetConversation}
        />
        <div className="chat-panel">
          <ChatMessages messages={messages} />
          <ChatInput onSend={sendMessage} disabled={isStreaming} />
        </div>
      </section>
      {error && <Toast message={error} onRetry={retryLastPrompt} />}
    </div>
  );
}
