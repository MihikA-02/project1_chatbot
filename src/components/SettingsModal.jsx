import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cpu, ExternalLink, Info, Monitor, Moon, RotateCcw, SlidersHorizontal, Sun, Trash2, X, Zap } from 'lucide-react';
import AuraLogo from './AuraLogo';
import { APP, DEFAULT_SETTINGS, DEVELOPER } from '../config';

const TABS = [
  { id: 'general', label: 'General', icon: SlidersHorizontal },
  { id: 'ai', label: 'AI', icon: Cpu },
  { id: 'about', label: 'About', icon: Info },
];

function Row({ title, hint, children }) {
  return (
    <div className="flex flex-col gap-3 border-b border-line/[0.07] py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="sm:max-w-[55%]">
        <div className="text-sm font-semibold">{title}</div>
        {hint && <div className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</div>}
      </div>
      <div className="sm:w-60">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 rounded-full transition-colors ${checked ? 'bg-gradient-to-r from-violet-500 to-indigo-500' : 'bg-line/20'}`}>
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
    </button>
  );
}

const inputCls = 'h-10 w-full rounded-xl border border-line/10 bg-base/50 px-3 text-sm outline-none transition focus:border-violet-400/50 focus:shadow-glow';

export default function SettingsModal({ open, tab: initialTab, onClose, settings, update, models, conversationCount, onClearHistory }) {
  const [tab, setTab] = useState('general');
  useEffect(() => { if (open) setTab(initialTab || 'general'); }, [open, initialTab]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label="Settings"
            className="glass flex h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl shadow-soft sm:h-[600px] sm:rounded-3xl"
            initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-line/[0.07] px-5 py-4 sm:px-6">
              <h2 className="text-lg font-bold">Settings</h2>
              <button onClick={onClose} aria-label="Close settings" className="flex h-9 w-9 items-center justify-center rounded-xl text-muted transition hover:bg-line/10 hover:text-ink"><X size={19} /></button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
              <div role="tablist" className="flex shrink-0 gap-1 overflow-x-auto border-b border-line/[0.07] p-2 sm:w-44 sm:flex-col sm:border-b-0 sm:border-r sm:p-3">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                    className={`flex items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${tab === id ? 'bg-violet-500/15 text-ink' : 'text-muted hover:bg-line/[0.07] hover:text-ink'}`}>
                    <Icon size={16} className={tab === id ? 'text-violet-400' : ''} />{label}
                  </button>
                ))}
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-5 py-1 sm:px-8" role="tabpanel">
                {tab === 'general' && (
                  <>
                    <Row title="Display name" hint="Shown in the sidebar profile. Stored only in this browser.">
                      <input className={inputCls} value={settings.userName} maxLength={30} onChange={(e) => update({ userName: e.target.value })} aria-label="Display name" />
                    </Row>
                    <Row title="Theme" hint="Dark is the signature look; light and system are available.">
                      <div className="grid grid-cols-3 gap-1 rounded-xl bg-line/[0.07] p-1">
                        {[['dark', 'Dark', Moon], ['light', 'Light', Sun], ['system', 'Auto', Monitor]].map(([v, label, Icon]) => (
                          <button key={v} onClick={() => update({ theme: v })} aria-pressed={settings.theme === v}
                            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition ${settings.theme === v ? 'bg-surface text-ink shadow' : 'text-muted hover:text-ink'}`}>
                            <Icon size={14} />{label}
                          </button>
                        ))}
                      </div>
                    </Row>
                    <Row title="Animations" hint="Turn off to disable motion effects. Your system's reduced-motion setting is always respected.">
                      <Toggle checked={settings.animations} onChange={(v) => update({ animations: v })} label="Animations" />
                    </Row>
                    <Row title="Chat history" hint={`${conversationCount} conversation${conversationCount === 1 ? '' : 's'} saved in this browser.`}>
                      <button onClick={onClearHistory} disabled={!conversationCount}
                        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-rose-400/30 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-40">
                        <Trash2 size={15} /> Clear all history
                      </button>
                    </Row>
                  </>
                )}

                {tab === 'ai' && (
                  <>
                    <Row title="Model" hint={models.configured === false ? 'Add your Groq API key to load the models available to you.' : 'Models available to your Groq key.'}>
                      {models.loading ? (
                        <div className="skeleton h-10 w-full" />
                      ) : (
                        <select className={inputCls} value={settings.model} onChange={(e) => update({ model: e.target.value })} aria-label="Model">
                          <option value="">Server default ({models.defaultModel})</option>
                          {models.list.filter((m) => m !== models.defaultModel).map((m) => <option key={m} value={m}>{m}</option>)}
                        </select>
                      )}
                    </Row>
                    <Row title={`Temperature · ${settings.temperature.toFixed(1)}`} hint="Lower is focused and consistent; higher is more creative.">
                      <input type="range" min="0" max="2" step="0.1" value={settings.temperature} onChange={(e) => update({ temperature: Number(e.target.value) })} className="w-full accent-violet-500" aria-label="Temperature" />
                    </Row>
                    <Row title={`Max response length · ${settings.maxTokens.toLocaleString()} tokens`} hint="Upper limit on how long a single reply can be.">
                      <input type="range" min="256" max="8192" step="256" value={settings.maxTokens} onChange={(e) => update({ maxTokens: Number(e.target.value) })} className="w-full accent-violet-500" aria-label="Maximum response tokens" />
                    </Row>
                    <Row title="Reset AI preferences" hint="Restore the default model, temperature and length.">
                      <button onClick={() => update({ model: DEFAULT_SETTINGS.model, temperature: DEFAULT_SETTINGS.temperature, maxTokens: DEFAULT_SETTINGS.maxTokens })}
                        className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-line/15 text-sm font-medium transition hover:bg-line/10">
                        <RotateCcw size={15} /> Reset to defaults
                      </button>
                    </Row>
                  </>
                )}

                {tab === 'about' && (
                  <div className="py-6">
                    <div className="flex items-center gap-4">
                      <AuraLogo size={56} />
                      <div>
                        <div className="text-xl font-extrabold tracking-tight">{APP.name}</div>
                        <div className="text-sm text-muted">Version {APP.version}</div>
                      </div>
                    </div>
                    <p className="mt-5 text-sm leading-relaxed text-muted">{APP.tagline} Chats are stored only in this browser, and your Groq API key stays on the server, never in the page.</p>
                    <a href="https://groq.com" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl border border-line/10 bg-surface/60 px-4 py-2.5 text-sm font-medium transition hover:border-violet-400/40">
                      <Zap size={15} className="text-cyan-400" /> Powered by Groq <ExternalLink size={13} className="text-muted" />
                    </a>
                    <div className="mt-6 rounded-2xl border border-line/10 bg-surface/50 p-5">
                      <div className="text-xs font-medium text-muted">Developer</div>
                      <div className="mt-1 text-base font-semibold">{DEVELOPER.name}</div>
                      <div className="text-sm text-muted">{DEVELOPER.role}</div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {[['GitHub', DEVELOPER.github], ['LinkedIn', DEVELOPER.linkedin]].map(([label, href]) => (
                          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-line/[0.07] px-3 py-1.5 text-xs font-medium transition hover:bg-line/15">{label}<ExternalLink size={12} /></a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
