import { motion } from "framer-motion";

/** "Marlowe is typing" — three dots with a perpetual stagger bounce. */
export function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="rounded-xl rounded-bl-sm bg-surface-2 px-4 py-3">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="block h-1.5 w-1.5 rounded-full bg-ink-muted"
              animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.16,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
