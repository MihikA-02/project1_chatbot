import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Cpu, Download, FileText, Menu, Plus } from 'lucide-react';

export default function ChatHeader({ title, model, canExport, onOpenSidebar, onNewChat, onExport, onOpenModelSettings }) {
  const [menu, setMenu] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => { if (!ref.current?.contains(e.target)) setMenu(false); };
    const esc = (e) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [menu]);

  const pick = (fmt) => { setMenu(false); onExport(fmt); };

  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center gap-2 border-b border-line/[0.07] px-3 sm:px-5">
      <button onClick={onOpenSidebar} aria-label="Open sidebar" className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-line/10 hover:text-ink lg:hidden">
        <Menu size={20} />
      </button>
      <h1 className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-[0.95rem]">{title}</h1>

      <button onClick={onOpenModelSettings} title="Change model" className="hidden max-w-[220px] items-center gap-2 rounded-xl border border-line/10 bg-surface/50 px-3 py-1.5 text-xs text-muted transition hover:border-violet-400/40 hover:text-ink sm:flex">
        <Cpu size={14} className="shrink-0 text-violet-400" />
        <span className="truncate font-mono">{model}</span>
      </button>

      <div className="relative" ref={ref}>
        <button
          onClick={() => canExport && setMenu((v) => !v)} disabled={!canExport}
          aria-haspopup="menu" aria-expanded={menu} aria-label="Export conversation" title={canExport ? 'Export conversation' : 'Nothing to export yet'}
          className="flex h-9 items-center gap-1 rounded-xl px-2.5 text-muted transition hover:bg-line/10 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <Download size={17} /><ChevronDown size={13} />
        </button>
        <AnimatePresence>
          {menu && (
            <motion.div
              role="menu" initial={{ opacity: 0, y: -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.97 }} transition={{ duration: 0.15 }}
              className="glass absolute right-0 top-11 w-48 rounded-2xl p-1.5 shadow-soft"
            >
              {[['md', 'Markdown (.md)'], ['txt', 'Plain text (.txt)']].map(([fmt, label]) => (
                <button key={fmt} role="menuitem" onClick={() => pick(fmt)} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-line/10">
                  <FileText size={15} className="text-violet-400" />{label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button onClick={onNewChat} aria-label="New chat" title="New chat (Alt + N)" className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-md shadow-violet-500/25 transition hover:brightness-110 lg:hidden">
        <Plus size={18} />
      </button>
    </header>
  );
}
