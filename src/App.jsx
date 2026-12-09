import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import Sidebar from './components/Sidebar';
import ChatHeader from './components/ChatHeader';
import ChatMessage from './components/ChatMessage';
import MessageComposer from './components/MessageComposer';
import WelcomeScreen from './components/WelcomeScreen';
import SettingsModal from './components/SettingsModal';
import ConfirmDialog from './components/ConfirmDialog';
import StatusBanner from './components/StatusBanner';
import Toast from './components/Toast';
import LandingPage from './components/LandingPage';
import useChat from './hooks/useChat';
import useLocalStorage from './hooks/useLocalStorage';
import { fetchHealth, fetchModels } from './services/chatApi';
import { copyToClipboard, exportConversation } from './utils/chatHelpers';
import { DEFAULT_SETTINGS } from './config';

function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-44 left-[20%] h-[30rem] w-[30rem] animate-drift rounded-full bg-violet-600/20 blur-[130px] dark:bg-violet-600/25" />
      <div className="absolute right-[-8rem] top-1/3 h-[26rem] w-[26rem] animate-drift rounded-full bg-indigo-500/15 blur-[130px] [animation-delay:-7s]" />
      <div className="absolute -bottom-48 left-[35%] h-[26rem] w-[26rem] animate-drift rounded-full bg-cyan-400/10 blur-[130px] [animation-delay:-13s]" />
      <div className="ambient-grid absolute inset-0" />
    </div>
  );
}

export default function App() {
  const [stored, setSettings] = useLocalStorage('aura.settings.v1', DEFAULT_SETTINGS);
  const settings = { ...DEFAULT_SETTINGS, ...stored };
  const updateSettings = useCallback((patch) => setSettings((s) => ({ ...DEFAULT_SETTINGS, ...s, ...patch })), [setSettings]);

  const chat = useChat({ settings });
  const { activeConv, activeId, isStreaming } = chat;
  const messages = activeConv?.messages ?? [];

  const [collapsed, setCollapsed] = useLocalStorage('aura.sidebarCollapsed.v1', false);
  const [entered, setEntered] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [settingsState, setSettingsState] = useState({ open: false, tab: 'general' });
  const [confirm, setConfirm] = useState(null); // { type: 'delete', id } | { type: 'clear' }
  const [toasts, setToasts] = useState([]);
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [health, setHealth] = useState(null);
  const [models, setModels] = useState({ list: [], defaultModel: '…', configured: undefined, loading: true });
  const [prefersDark, setPrefersDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);

  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);
  const stickRef = useRef(true);
  const [showJump, setShowJump] = useState(false);

  /* ── Toasts ───────────────────────────── */
  const notify = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-2), { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  /* ── Theme & motion ───────────────────── */
  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const on = (e) => setPrefersDark(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('no-motion', !settings.animations);
  }, [isDark, settings.animations]);

  /* ── Backend status & models ──────────── */
  const refreshStatus = useCallback(async () => {
    const h = await fetchHealth();
    setHealth(h);
    if (!h.reachable) { setModels((m) => ({ ...m, loading: false })); return; }
    try {
      const data = await fetchModels();
      setModels({ list: data.models, defaultModel: data.defaultModel, configured: data.configured, loading: false });
    } catch {
      setModels({ list: [], defaultModel: h.defaultModel ?? '…', configured: h.configured, loading: false });
    }
  }, []);
  useEffect(() => { refreshStatus(); }, [refreshStatus]);
  useEffect(() => {
    const up = () => { setOnline(true); refreshStatus(); };
    const down = () => setOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down); };
  }, [refreshStatus]);

  /* ── Actions ──────────────────────────── */
  const focusInput = () => requestAnimationFrame(() => inputRef.current?.focus());
  const handleNewChat = useCallback(() => { chat.newChat(); setMobileOpen(false); setQuery(''); focusInput(); }, [chat.newChat]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleSelect = useCallback((id) => { chat.selectChat(id); setMobileOpen(false); stickRef.current = true; focusInput(); }, [chat.selectChat]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleSend = useCallback((text) => {
    if (!online) { notify("You're offline. Reconnect to send messages.", 'error'); return; }
    stickRef.current = true;
    chat.send(text).then(() => { if (!health?.reachable) refreshStatus(); });
  }, [chat.send, online, notify, health, refreshStatus]); // eslint-disable-line react-hooks/exhaustive-deps
  const handleCopy = useCallback(async (text) => {
    const ok = await copyToClipboard(text);
    notify(ok ? 'Copied to clipboard' : 'Could not copy', ok ? 'success' : 'error');
    return ok;
  }, [notify]);
  const openSettings = useCallback((tab = 'general') => { setSettingsState({ open: true, tab }); setMobileOpen(false); }, []);
  const openSearch = useCallback(() => {
    setCollapsed(false);
    setMobileOpen(true);
    setTimeout(() => searchRef.current?.focus(), 60);
  }, [setCollapsed]);

  const handleConfirm = () => {
    if (confirm?.type === 'delete') { chat.deleteChat(confirm.id); notify('Conversation deleted'); }
    if (confirm?.type === 'clear') { chat.clearAll(); setSettingsState((s) => ({ ...s, open: false })); notify('All chat history cleared'); }
    setConfirm(null);
  };

  /* ── Keyboard shortcuts ───────────────── */
  useEffect(() => {
    const onKey = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
      else if (mod && e.key === ',') { e.preventDefault(); openSettings(); }
      else if (e.altKey && e.code === 'KeyN') { e.preventDefault(); handleNewChat(); }
      else if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openSearch, openSettings, handleNewChat]);

  /* ── Scrolling ────────────────────────── */
  const onScroll = () => {
    const el = scrollRef.current;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    stickRef.current = near;
    setShowJump(!near);
  };
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [messages]);
  useLayoutEffect(() => { stickRef.current = true; setShowJump(false); const el = scrollRef.current; if (el) el.scrollTop = el.scrollHeight; }, [activeId]);
  const jumpToBottom = () => { stickRef.current = true; scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }); setShowJump(false); };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === 'assistant')?.id;
  const currentModel = settings.model || models.defaultModel;

  return (
    <MotionConfig reducedMotion={settings.animations ? 'user' : 'always'}>
      <AnimatePresence mode="wait">
        {!entered ? (
          <LandingPage key="landing" onEnter={() => setEntered(true)} />
        ) : (
          <motion.div
            key="workspace"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-[100dvh] overflow-hidden bg-base text-ink"
          >
            <AmbientBackground />

        <Sidebar
          conversations={chat.conversations} activeId={activeId}
          collapsed={collapsed} mobileOpen={mobileOpen}
          query={query} setQuery={setQuery} searchRef={searchRef}
          userName={settings.userName} isDark={isDark}
          onToggleCollapse={() => setCollapsed((v) => !v)} onCloseMobile={() => setMobileOpen(false)}
          onNewChat={handleNewChat} onSelect={handleSelect} onRename={chat.renameChat}
          onRequestDelete={(id) => setConfirm({ type: 'delete', id })}
          onOpenSettings={() => openSettings()}
          onToggleTheme={() => updateSettings({ theme: isDark ? 'light' : 'dark' })}
          onExpandForSearch={openSearch}
        />

        <main className="relative z-10 flex min-w-0 flex-1 flex-col">
          <ChatHeader
            title={activeConv?.title ?? 'New chat'} model={currentModel} canExport={messages.length > 0}
            onOpenSidebar={() => setMobileOpen(true)} onNewChat={handleNewChat}
            onExport={(fmt) => { exportConversation(activeConv, fmt); notify(`Exported as .${fmt}`); }}
            onOpenModelSettings={() => openSettings('ai')}
          />
          <StatusBanner online={online} health={health} />

          <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <AnimatePresence mode="wait" initial={false}>
              {messages.length === 0 ? (
                <motion.div key="welcome" className="min-h-full" exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.18 }}>
                  <WelcomeScreen onPick={handleSend} disabled={isStreaming} />
                </motion.div>
              ) : (
                <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="mx-auto w-full max-w-3xl space-y-7 px-4 py-6 sm:px-6">
                  {messages.map((m) => (
                    <ChatMessage
                      key={m.id} message={m} isLast={m.id === lastAssistantId} busy={isStreaming}
                      onCopy={handleCopy} onRegenerate={chat.regenerate} onEdit={chat.editMessage}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {showJump && messages.length > 0 && (
              <motion.button
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} onClick={jumpToBottom} aria-label="Scroll to latest message"
                className="glass absolute bottom-36 left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full shadow-soft transition hover:border-violet-400/50"
              >
                <ArrowDown size={16} />
              </motion.button>
            )}
          </AnimatePresence>

          <MessageComposer onSend={handleSend} onStop={chat.stop} isStreaming={isStreaming} inputRef={inputRef} disabled={!online} />
        </main>

        <SettingsModal
          open={settingsState.open} tab={settingsState.tab} onClose={() => setSettingsState((s) => ({ ...s, open: false }))}
          settings={settings} update={updateSettings} models={models}
          conversationCount={chat.conversations.length} onClearHistory={() => setConfirm({ type: 'clear' })}
        />
        <ConfirmDialog
          open={!!confirm}
          title={confirm?.type === 'clear' ? 'Clear all history?' : 'Delete this conversation?'}
          message={confirm?.type === 'clear' ? 'Every saved conversation will be permanently removed from this browser.' : 'This conversation will be permanently removed. This can’t be undone.'}
          confirmLabel={confirm?.type === 'clear' ? 'Clear all' : 'Delete'}
          onConfirm={handleConfirm} onCancel={() => setConfirm(null)}
        />
        <Toast toasts={toasts} onDismiss={dismissToast} />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
