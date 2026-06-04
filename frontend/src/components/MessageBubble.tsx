import { motion } from "framer-motion";
import { Warning } from "@phosphor-icons/react";
import type { ChatMessage } from "../lib/types";

interface Props {
  message: ChatMessage;
}

/**
 * A single chat turn. User turns are white (inverse) pills aligned right;
 * AI turns are charcoal surfaces aligned left — clear sender distinction
 * via surface, per the dark-canvas spec. Error turns get a coral hairline.
 */
export function MessageBubble({ message }: Props) {
  const isUser = message.sender === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
    >
      <div
        className={[
          "max-w-[85%] whitespace-pre-wrap break-words px-4 py-2.5 text-[15px] leading-[1.4] tracking-[-0.15px]",
          isUser
            ? "rounded-xl rounded-br-sm bg-ink text-black"
            : message.isError
              ? "rounded-xl rounded-bl-sm border border-grad-coral/40 bg-surface-2 text-ink"
              : "rounded-xl rounded-bl-sm bg-surface-2 text-ink",
        ].join(" ")}
      >
        {message.isError && (
          <span className="mb-1 flex items-center gap-1.5 text-[13px] font-medium text-grad-coral">
            <Warning size={14} weight="fill" />
            Couldn&apos;t send
          </span>
        )}
        {message.text}
      </div>
    </motion.div>
  );
}
