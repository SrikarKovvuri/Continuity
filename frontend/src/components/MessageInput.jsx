import { useRef, useEffect } from "react";

const SendIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

export default function MessageInput({ onSend, disabled }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (!disabled) textareaRef.current?.focus();
  }, [disabled]);

  function autoResize() {
    const el = textareaRef.current;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function submit() {
    const value = textareaRef.current.value.trim();
    if (!value || disabled) return;
    onSend(value);
    textareaRef.current.value = "";
    textareaRef.current.style.height = "auto";
  }

  return (
    <div className="input-area">
      <textarea
        ref={textareaRef}
        rows={1}
        placeholder="Message..."
        onInput={autoResize}
        onKeyDown={handleKeyDown}
        disabled={disabled}
      />
      <button className="send-btn" onClick={submit} disabled={disabled}>
        <SendIcon />
      </button>
    </div>
  );
}
