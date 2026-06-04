import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChatCircleDots } from "@phosphor-icons/react";
import { useChat } from "../hooks/useChat";
import { ChatWidget } from "./ChatWidget";

/**
 * Bottom-right docked launcher + panel. Owns the open/closed state and the
 * chat session (via useChat) so the transcript persists while toggling.
 */
export function ChatDock() {
  const [open, setOpen] = useState(false);
  const chat = useChat();

  return (
    <>
      {/* Launcher pill — the only persistent on-canvas affordance. */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, scale: 0.8, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 12 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="elev-float fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-pill bg-ink py-3 pl-4 pr-5 text-[14px] font-medium tracking-[-0.14px] text-black"
          >
            <ChatCircleDots size={20} weight="fill" />
            Ask Marlowe
          </motion.button>
        )}
      </AnimatePresence>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
            className="fixed inset-x-3 bottom-3 top-3 z-50 mx-auto sm:inset-auto sm:bottom-5 sm:right-5 sm:top-auto sm:mx-0 sm:h-[min(640px,calc(100dvh-2.5rem))] sm:w-[400px]"
          >
            <ChatWidget chat={chat} onClose={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
