import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronsLeft, ChevronsRight, MessageSquare, Moon, Pencil, Plus, Search, Settings, Sun, Trash2, X } from 'lucide-react';
import AuraLogo from './AuraLogo';
import { groupByDate } from '../utils/chatHelpers';

/** Tooltip shown only while the desktop sidebar is collapsed. */
function Tip({ label, show, children }) {
  if (!show) return children;
  return (
    <div className="group/tip relative">
      {children}
      <span role="tooltip" className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-line/10 bg-elevated px-2.5 py-1.5 text-xs font-medium opacity-0 shadow-soft transition group-hover/tip:opacity-100 lg:block">
        {label}
      </span>
    </div>
  );
}

export default function Sidebar({
  conversations, activeId, collapsed, mobileOpen, query, setQuery, searchRef, userName, isDark,
  onToggleCollapse, onCloseMobile, onNewChat, onSelect, onRename, onRequestDelete, onOpenSettings, onToggleTheme, onExpandForSearch,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');
  const draftRef = useRef('');
  const c = collapsed; // desktop-collapsed (mobile drawer is always expanded)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((x) => x.title.toLowerCase().includes(q) || x.messages.some((m) => m.content.toLowerCase().includes(q)));
  }, [conversations, query]);
  const groups = useMemo(() => groupByDate(filtered), [filtered]);

  const startRename = (conv) => { setEditingId(conv.id); setDraft(conv.title); draftRef.current = conv.title; };
  const commitRename = () => { if (editingId) onRename(editingId, draftRef.current); setEditingId(null); };

  const initial = (userName || 'You').trim().charAt(0).toUpperCase();
  const iconBtn = 'flex h-10 w-10 items-center justify-center rounded-xl text-muted transition hover:bg-line/10 hover:text-ink';

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCloseMobile} className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden" aria-hidden="true" />
        )}
      </AnimatePresence>

      <aside
        aria-label="Conversations"
        className={`glass fixed inset-y-0 left-0 z-40 flex w-[86vw] max-w-[320px] flex-col rounded-none border-y-0 border-l-0 transition-[transform,width] duration-300 ease-[cubic-bezier(.22,1,.36,1)] lg:static lg:max-w-none lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} ${c ? 'lg:w-[76px]' : 'lg:w-[288px]'}`}
      >
        {/* Brand */}
        <div className={`flex h-14 shrink-0 items-center px-4 ${c ? 'lg:justify-center lg:px-0' : 'justify-between'}`}>
          <div className="flex items-center gap-3">
            <AuraLogo size={32} />
            <span className={`text-lg font-extrabold tracking-tight ${c ? 'lg:hidden' : ''}`}>AURA <span className="text-gradient">AI</span></span>
          </div>
          <button onClick={onCloseMobile} aria-label="Close sidebar" className={`${iconBtn} h-9 w-9 lg:hidden`}><X size={18} /></button>
        </div>

        {/* New chat */}
        <div className={`px-3 pb-2 pt-1 ${c ? 'lg:flex lg:justify-center' : ''}`}>
          <Tip label="New chat" show={c}>
            <motion.button
              onClick={onNewChat} whileTap={{ scale: 0.97 }} title="New chat (Alt + N)"
              className={`group relative flex h-11 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-shadow hover:shadow-violet-500/45 ${c ? 'w-full lg:w-11' : 'w-full'}`}
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <Plus size={18} strokeWidth={2.6} className="transition-transform duration-300 group-hover:rotate-90" />
              <span className={c ? 'lg:hidden' : ''}>New chat</span>
            </motion.button>
          </Tip>
        </div>

        {/* Search */}
        <div className={`px-3 pb-2 ${c ? 'lg:flex lg:justify-center' : ''}`}>
          {c ? (
            <Tip label="Search (Ctrl K)" show><button onClick={onExpandForSearch} aria-label="Search conversations" className={`${iconBtn} hidden lg:flex`}><Search size={18} /></button></Tip>
          ) : null}
          <div className={`relative ${c ? 'lg:hidden' : ''}`}>
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), e.currentTarget.blur())}
              placeholder="Search conversations" aria-label="Search conversations"
              className="h-10 w-full rounded-xl border border-line/10 bg-base/40 pl-9 pr-14 text-sm outline-none transition placeholder:text-muted/70 focus:border-violet-400/50 focus:shadow-glow"
            />
            {query ? (
              <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:text-ink"><X size={14} /></button>
            ) : (
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border border-line/10 px-1.5 py-0.5 font-mono text-[10px] text-muted">Ctrl K</kbd>
            )}
          </div>
        </div>

        {/* Conversations */}
        <nav className={`min-h-0 flex-1 overflow-y-auto px-2 pb-2 ${c ? 'lg:hidden' : ''}`}>
          {conversations.length === 0 ? (
            <div className="mx-2 mt-6 rounded-2xl border border-dashed border-line/15 p-5 text-center">
              <MessageSquare size={22} className="mx-auto mb-2 text-violet-400" />
              <p className="text-sm font-medium">No conversations yet</p>
              <p className="mt-1 text-xs text-muted">Send a message to start your first chat.</p>
            </div>
          ) : groups.length === 0 ? (
            <p className="mx-3 mt-6 text-center text-sm text-muted">No chats match “{query}”.</p>
          ) : (
            groups.map((g) => (
              <div key={g.label} className="mb-3">
                <div className="px-3 pb-1 pt-2 text-xs font-medium text-muted/80">{g.label}</div>
                {g.items.map((conv) => {
                  const active = conv.id === activeId;
                  return (
                    <div key={conv.id} className={`group relative mb-0.5 flex items-center rounded-xl transition-colors ${active ? 'bg-violet-500/15' : 'hover:bg-line/[0.07]'}`}>
                      {active && <span className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-full bg-gradient-to-b from-violet-400 to-cyan-400" />}
                      {editingId === conv.id ? (
                        <div className="flex w-full items-center gap-1 px-2 py-1.5">
                          <input
                            autoFocus value={draft} maxLength={80} aria-label="Conversation name"
                            onChange={(e) => { setDraft(e.target.value); draftRef.current = e.target.value; }}
                            onKeyDown={(e) => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditingId(null); }}
                            className="h-8 min-w-0 flex-1 rounded-lg border border-violet-400/50 bg-base/60 px-2 text-sm outline-none"
                          />
                          <button onClick={commitRename} aria-label="Save name" className="rounded-lg p-1.5 text-emerald-400 hover:bg-line/10"><Check size={15} /></button>
                          <button onClick={() => setEditingId(null)} aria-label="Cancel rename" className="rounded-lg p-1.5 text-muted hover:bg-line/10"><X size={15} /></button>
                        </div>
                      ) : (
                        <>
                          <button onClick={() => onSelect(conv.id)} aria-current={active ? 'page' : undefined} className="min-w-0 flex-1 truncate px-3 py-2.5 text-left text-sm">
                            <span className={active ? 'font-semibold' : 'text-ink/85'}>{conv.title}</span>
                          </button>
                          <div className="flex shrink-0 pr-1 opacity-100 transition lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                            <button onClick={() => startRename(conv)} aria-label={`Rename ${conv.title}`} title="Rename" className="rounded-lg p-1.5 text-muted transition hover:bg-line/10 hover:text-ink"><Pencil size={14} /></button>
                            <button onClick={() => onRequestDelete(conv.id)} aria-label={`Delete ${conv.title}`} title="Delete" className="rounded-lg p-1.5 text-muted transition hover:bg-rose-500/15 hover:text-rose-400"><Trash2 size={14} /></button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </nav>
        {c && <div className="hidden flex-1 lg:block" />}

        {/* Footer */}
        <div className="shrink-0 border-t border-line/[0.07] p-3">
          <div className={`mb-2 flex gap-1 ${c ? 'lg:flex-col lg:items-center' : ''}`}>
            <Tip label="Settings (Ctrl ,)" show={c}><button onClick={onOpenSettings} aria-label="Settings" className={iconBtn}><Settings size={18} /></button></Tip>
            <Tip label={isDark ? 'Light mode' : 'Dark mode'} show={c}><button onClick={onToggleTheme} aria-label="Toggle theme" className={iconBtn}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button></Tip>
            <div className="flex-1 lg:hidden" />
            <div className={`flex-1 ${c ? 'lg:hidden' : 'hidden lg:block'}`} />
            <Tip label={c ? 'Expand sidebar' : ''} show={c}>
              <button onClick={onToggleCollapse} aria-label={c ? 'Expand sidebar' : 'Collapse sidebar'} className={`${iconBtn} hidden lg:flex`}>
                {c ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
              </button>
            </Tip>
          </div>
          <Tip label={userName || 'You'} show={c}>
            <button onClick={onOpenSettings} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-line/10 ${c ? 'lg:justify-center lg:p-1' : ''}`} aria-label="Profile settings">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-sm font-bold text-white">{initial}</span>
              <span className={`min-w-0 ${c ? 'lg:hidden' : ''}`}>
                <span className="block truncate text-sm font-semibold">{userName || 'You'}</span>
                <span className="block truncate text-xs text-muted">Chats stored on this device</span>
              </span>
            </button>
          </Tip>
        </div>
      </aside>
    </>
  );
}
