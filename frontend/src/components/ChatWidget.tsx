import { AnimatePresence, motion } from "framer-motion";
import { ArrowClockwise, Info, X } from "@phosphor-icons/react";
import { MessageList } from "./MessageList";
import { ChatComposer } from "./ChatComposer";
import type { UseChat } from "../hooks/useChat";

interface Props {
  chat: UseChat;
  onClose: () => void;
}

/** The floating support panel: header, transcript, notice, composer. */
export function ChatWidget({ chat, onClose }: Props) {
  return (
    <div className="elev-float flex h-full w-full flex-col overflow-hidden rounded-xl border border-hairline bg-surface-1">
      {/* Header */}
      <header className="flex items-center justify-between gap-3 border-b border-hairline-soft bg-canvas px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full font-display text-[15px] font-semibold text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--color-grad-violet), var(--color-grad-magenta))",
              }}
            >
              M
            </div>
            {/* Breathing online dot — perpetual micro-interaction. */}
            <motion.span
              className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-canvas bg-success"
              animate={{ scale: [1, 1.25, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
          <div className="leading-tight">
            <p className="text-[14px] font-semibold tracking-[-0.14px] text-ink">
              Marlowe
            </p>
            <p className="text-[12px] tracking-[-0.12px] text-ink-muted">
              AI Support · Online
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={chat.reset}
            aria-label="Start a new chat"
            title="Start a new chat"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-1 text-ink-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink active:scale-95"
          >
            <ArrowClockwise size={17} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-1 text-ink-muted transition-colors duration-200 hover:bg-surface-2 hover:text-ink active:scale-95"
          >
            <X size={17} />
          </button>
        </div>
      </header>

      {/* Transcript */}
      <MessageList
        messages={chat.messages}
        isSending={chat.isSending}
        onSuggestion={chat.send}
      />

      {/* Notice banner (e.g. truncation) */}
      <AnimatePresence>
        {chat.notice && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-hairline-soft bg-canvas"
          >
            <div className="flex items-start gap-2 px-4 py-2.5">
              <Info size={15} className="mt-0.5 shrink-0 text-accent" />
              <p className="flex-1 text-[13px] leading-[1.3] tracking-[-0.13px] text-ink-muted">
                {chat.notice}
              </p>
              <button
                type="button"
                onClick={chat.dismissNotice}
                aria-label="Dismiss"
                className="text-ink-muted hover:text-ink"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ChatComposer onSend={chat.send} disabled={chat.isSending} />
    </div>
  );
}
