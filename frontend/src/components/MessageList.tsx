import { useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import type { ChatMessage } from "../lib/types";

const SUGGESTIONS = [
  "What's your return policy?",
  "Do you ship to the USA?",
  "What are your support hours?",
  "Which payment methods do you accept?",
];

interface Props {
  messages: ChatMessage[];
  isSending: boolean;
  onSuggestion: (text: string) => void;
}

export function MessageList({ messages, isSending, onSuggestion }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the latest message / typing indicator.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isSending]);

  const isEmpty = messages.length === 0;

  return (
    <div className="scroll-thin flex-1 overflow-y-auto px-4 py-4">
      {isEmpty ? (
        <div className="flex h-full flex-col justify-end gap-5">
          <div>
            <h3 className="font-display text-[28px] leading-[1.0] tracking-display text-ink">
              Hey there.
            </h3>
            <p className="mt-2 max-w-[34ch] text-[15px] leading-[1.4] tracking-[-0.15px] text-ink-muted">
              I&apos;m Marlowe, the support agent for Marlowe Supply Co. Ask me
              about shipping, returns, payments — anything about your order.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSuggestion(s)}
                className="rounded-pill border border-hairline bg-surface-1 px-3.5 py-2 text-[13px] font-medium tracking-[-0.13px] text-ink-muted transition-colors duration-200 hover:border-hairline hover:bg-surface-2 hover:text-ink active:scale-[0.98]"
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
          </AnimatePresence>
          {isSending && <TypingIndicator />}
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
