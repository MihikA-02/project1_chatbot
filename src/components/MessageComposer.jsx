import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Paperclip, Square } from 'lucide-react';
import { MAX_INPUT_CHARS } from '../config';

export default function MessageComposer({ onSend, onStop, isStreaming, inputRef, disabled }) {
  const [value, setValue] = useState('');
  const canSend = value.trim().length > 0 && !isStreaming && !disabled;

  // Auto-resize up to ~8 lines
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value, inputRef]);

  const submit = () => {
    if (!canSend) return;
    onSend(value);
    setValue('');
  };

  const nearLimit = value.length > MAX_INPUT_CHARS * 0.8;

  return (
    <div className="relative z-10 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        <div className="glass rounded-[1.75rem] p-2 shadow-soft transition-all duration-300 focus-within:border-violet-400/50 focus-within:shadow-glow">
          <textarea
            ref={inputRef}
            value={value}
            rows={1}
            maxLength={MAX_INPUT_CHARS}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
            }}
            placeholder="Ask AURA anything..."
            aria-label="Message AURA"
            className="max-h-[200px] w-full resize-none bg-transparent px-4 pb-1 pt-3 text-[0.95rem] leading-relaxed outline-none placeholder:text-muted/70"
          />
          <div className="flex items-center justify-between px-1.5 pb-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button" disabled aria-disabled="true" title="Attachments aren't available yet" aria-label="Attachments aren't available yet"
                className="flex h-9 w-9 cursor-not-allowed items-center justify-center rounded-full text-muted/50"
              >
                <Paperclip size={18} />
              </button>
              <span className={`hidden text-xs sm:block ${nearLimit ? 'text-amber-500' : 'text-muted/70'}`}>
                {value.length > 0 ? `${value.length.toLocaleString()} / ${MAX_INPUT_CHARS.toLocaleString()}` : 'Enter to send · Shift + Enter for a new line'}
              </span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {isStreaming ? (
                <motion.button
                  key="stop" type="button" onClick={onStop} aria-label="Stop generating"
                  initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
                  className="flex h-10 items-center gap-2 rounded-full border border-line/15 bg-elevated px-4 text-sm font-medium transition hover:border-rose-400/50 hover:text-rose-400"
                >
                  <Square size={13} fill="currentColor" /> Stop
                </motion.button>
              ) : (
                <motion.button
                  key="send" type="button" onClick={submit} disabled={!canSend} aria-label="Send message"
                  initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}
                  whileHover={canSend ? { scale: 1.06 } : undefined} whileTap={canSend ? { scale: 0.92 } : undefined}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 text-white shadow-lg shadow-violet-500/30 transition-opacity disabled:opacity-35 disabled:shadow-none"
                >
                  <ArrowUp size={19} strokeWidth={2.6} />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-muted/80">Powered by Groq · AI can make mistakes.</p>
      </div>
    </div>
  );
}
