import { useState, useEffect } from "react";
import ChatWindow from "./components/ChatWindow";
import MessageInput from "./components/MessageInput";
import Sidebar from "./components/Sidebar";

const SYSTEM_PROMPT = "You are a helpful assistant.";

function createChat() {
  return {
    id: crypto.randomUUID(),
    title: "New Chat",
    model: "openai",
    messages: [{ role: "system", content: SYSTEM_PROMPT }],
    createdAt: Date.now(),
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem("chats");
    const chats = raw ? JSON.parse(raw) : [];
    if (chats.length > 0) {
      const savedId = localStorage.getItem("activeChatId");
      const activeId = chats.some((c) => c.id === savedId)
        ? savedId
        : chats[0].id;
      return { chats, activeId };
    }
  } catch {}
  const chat = createChat();
  return { chats: [chat], activeId: chat.id };
}

const initial = loadInitialState();

export default function App() {
  const [chats, setChats] = useState(initial.chats);
  const [activeChatId, setActiveChatId] = useState(initial.activeId);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    localStorage.setItem("chats", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem("activeChatId", activeChatId);
  }, [activeChatId]);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? chats[0];

  function updateActiveChat(updater) {
    setChats((prev) =>
      prev.map((c) => (c.id === activeChatId ? updater(c) : c))
    );
  }

  function handleNewChat() {
    const chat = createChat();
    setChats((prev) => [chat, ...prev]);
    setActiveChatId(chat.id);
    setError(null);
  }

  function handleSelectChat(id) {
    setActiveChatId(id);
    setError(null);
  }

  function handleDeleteChat(id) {
    setChats((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const fresh = createChat();
        setActiveChatId(fresh.id);
        return [fresh];
      }
      if (id === activeChatId) setActiveChatId(next[0].id);
      return next;
    });
  }

  async function handleSend(text) {
    const updated = [...activeChat.messages, { role: "user", content: text }];

    const isFirst = activeChat.messages.filter((m) => m.role === "user").length === 0;
    const newTitle = isFirst
      ? text.slice(0, 36) + (text.length > 36 ? "…" : "")
      : activeChat.title;

    updateActiveChat((c) => ({ ...c, messages: updated, title: newTitle }));
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updated, model: activeChat.model }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      updateActiveChat((c) => ({
        ...c,
        messages: [...updated, { role: "assistant", content: data.reply }],
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleRenameChat(id, title) {
    setChats((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title } : c))
    );
  }

  function handleModelChange(model) {
    updateActiveChat((c) => ({ ...c, model }));
  }

  return (
    <div className="app">
      <Sidebar
        chats={chats}
        activeChatId={activeChatId}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onRenameChat={handleRenameChat}
      />
      <div className="main">
        <header className="header">
          <span className="header-title">{activeChat.title}</span>
          <select
            className="model-select"
            value={activeChat.model}
            onChange={(e) => handleModelChange(e.target.value)}
            disabled={loading}
          >
            <option value="openai">GPT-4o</option>
            <option value="claude">Claude 3.5 Sonnet</option>
          </select>
        </header>

        <ChatWindow messages={activeChat.messages} loading={loading} />

        {error && <div className="error-banner">{error}</div>}

        <MessageInput onSend={handleSend} disabled={loading} />
      </div>
    </div>
  );
}
