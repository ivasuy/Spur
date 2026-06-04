import { useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent } from "react";
import { ArrowUp } from "@phosphor-icons/react";

interface Props {
  onSend: (text: string) => void;
  disabled: boolean;
}

const MAX_LENGTH = 4000;

export function ChatComposer({ onSend, disabled }: Props) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const canSend = value.trim().length > 0 && !disabled;

  function submit() {
    if (!canSend) return;
    onSend(value);
    setValue("");
    // Reset auto-grown height.
    if (textareaRef.current) textareaRef.current.style.height = "auto";
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function handleInput(e: ChangeEvent<HTMLTextAreaElement>) {
    setValue(e.target.value.slice(0, MAX_LENGTH));
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }

  const nearLimit = value.length > MAX_LENGTH * 0.9;

  return (
    <div className="border-t border-hairline-soft bg-canvas px-3 py-3">
      <div
        className={[
          "flex items-end gap-2 rounded-md bg-surface-1 px-3 py-2 transition-shadow duration-200",
          focused ? "ring-focus" : "",
        ].join(" ")}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Message Marlowe…"
          aria-label="Type your message"
          className="max-h-[120px] flex-1 resize-none bg-transparent py-1 text-[15px] leading-[1.4] tracking-[-0.15px] text-ink placeholder:text-ink-muted focus:outline-none"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!canSend}
          aria-label="Send message"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-black transition-transform duration-150 enabled:hover:-translate-y-px enabled:active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowUp size={18} weight="bold" />
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between px-1">
        <span className="text-[12px] tracking-[-0.12px] text-ink-muted">
          Enter to send · Shift+Enter for a new line
        </span>
        {nearLimit && (
          <span className="text-[12px] tabular-nums text-grad-coral">
            {value.length}/{MAX_LENGTH}
          </span>
        )}
      </div>
    </div>
  );
}
