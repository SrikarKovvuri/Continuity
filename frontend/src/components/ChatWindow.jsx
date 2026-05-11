import { useEffect, useRef } from "react";

function TypingIndicator() {
  return (
    <div className="message-row assistant">
      <div className="typing-bubble">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
    </div>
  );
}

export default function ChatWindow({ messages, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const visible = messages.filter((m) => m.role !== "system");

  if (visible.length === 0 && !loading) {
    return (
      <div className="chat-window">
        <div className="empty-state">
          <span className="icon">💬</span>
          <p>Send a message to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      {visible.map((msg, i) => (
        <div key={i} className={`message-row ${msg.role}`}>
          <div className="bubble">{msg.content}</div>
        </div>
      ))}
      {loading && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  );
}
