import { useState, useRef, useEffect } from "react";

const PenIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

function ChatItem({ chat, isActive, onSelect, onDelete, onRename }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(chat.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.select();
    }
  }, [editing]);

  // Keep value in sync if title changes externally (e.g. auto-title from first message)
  useEffect(() => {
    if (!editing) setValue(chat.title);
  }, [chat.title, editing]);

  function startEditing(e) {
    e.stopPropagation();
    setValue(chat.title);
    setEditing(true);
  }

  function commit() {
    const trimmed = value.trim();
    if (trimmed && trimmed !== chat.title) {
      onRename(chat.id, trimmed);
    }
    setEditing(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      setValue(chat.title);
      setEditing(false);
    }
  }

  return (
    <div
      className={`sidebar-item ${isActive ? "active" : ""}`}
      onClick={() => !editing && onSelect(chat.id)}
      onDoubleClick={startEditing}
      title="Double-click to rename"
    >
      {editing ? (
        <input
          ref={inputRef}
          className="sidebar-rename-input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={commit}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <span className="sidebar-item-title">{chat.title}</span>
      )}

      {!editing && (
        <button
          className="sidebar-delete-btn"
          title="Delete chat"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(chat.id);
          }}
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
}

export default function Sidebar({
  chats,
  activeChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <span className="sidebar-brand">Continuity</span>
        <button className="new-chat-btn" onClick={onNewChat} title="New chat">
          <PenIcon />
        </button>
      </div>

      <div className="sidebar-list">
        {chats.map((chat) => (
          <ChatItem
            key={chat.id}
            chat={chat}
            isActive={chat.id === activeChatId}
            onSelect={onSelectChat}
            onDelete={onDeleteChat}
            onRename={onRenameChat}
          />
        ))}
      </div>
    </aside>
  );
}
