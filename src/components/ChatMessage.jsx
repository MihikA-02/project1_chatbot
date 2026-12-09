import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertTriangle, Check, Copy, Pencil, RefreshCw } from 'lucide-react';
import AuraLogo from './AuraLogo';
import CodeBlock from './CodeBlock';
import TypingIndicator from './TypingIndicator';
import { formatTime } from '../utils/chatHelpers';
import { MAX_INPUT_CHARS } from '../config';

const mdComponents = {
  pre: ({ children }) => <>{children}</>,
  code({ className, children }) {
    const match = /language-([\w+#-]+)/.exec(className || '');
    const text = String(children).replace(/\n$/, '');
    if (match || text.includes('\n')) return <CodeBlock language={match?.[1]} code={text} />;
    return <code className="inline-code">{children}</code>;
  },
  table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
  a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
};

const Markdown = memo(function Markdown({ content }) {
  return <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]} components={mdComponents}>{content}</ReactMarkdown></div>;
});

function ActionButton({ label, onClick, children }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-line/10 hover:text-ink">
      {children}
    </button>
  );
}

function ChatMessage({ message, isLast, busy, onCopy, onRegenerate, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copy = async () => {
    if (await onCopy(message.content)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };
  const startEdit = () => { setDraft(message.content); setEditing(true); };
  const saveEdit = () => { if (draft.trim()) { setEditing(false); onEdit(message.id, draft); } };

  const motionProps = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, ease: 'easeOut' } };

  if (isUser) {
    return (
      <motion.div {...motionProps} className="group flex flex-col items-end">
        {editing ? (
          <div className="w-full max-w-[85%] rounded-3xl border border-violet-400/40 bg-elevated p-3 shadow-glow">
            <textarea
              autoFocus value={draft} maxLength={MAX_INPUT_CHARS} rows={Math.min(8, draft.split('\n').length + 1)}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(); }
                if (e.key === 'Escape') setEditing(false);
              }}
              className="w-full resize-none bg-transparent px-2 py-1 text-[0.95rem] leading-relaxed outline-none"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 text-sm text-muted transition hover:bg-line/10 hover:text-ink">Cancel</button>
              <button onClick={saveEdit} disabled={!draft.trim()} className="rounded-lg bg-gradient-to-r from-violet-500 to-indigo-500 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-40">Save & resend</button>
            </div>
          </div>
        ) : (
          <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-3xl rounded-br-lg border border-line/10 bg-elevated px-4 py-3 text-[0.95rem] leading-relaxed shadow-sm">
            {message.content}
          </div>
        )}
        {!editing && (
          <div className="mt-1 flex items-center gap-0.5 pr-1">
            <span className="mr-1 text-xs text-muted/80">{formatTime(message.createdAt)}{message.edited && ' · edited'}</span>
            <div className="flex opacity-100 transition lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
              <ActionButton label={copied ? 'Copied' : 'Copy message'} onClick={copy}>{copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}</ActionButton>
              {!busy && <ActionButton label="Edit message" onClick={startEdit}><Pencil size={15} /></ActionButton>}
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  const waiting = message.streaming && !message.content;
  return (
    <motion.div {...motionProps} className="group flex gap-3 sm:gap-4">
      <AuraLogo size={32} glow={false} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        {waiting ? (
          <TypingIndicator />
        ) : (
          <>
            {message.content && <Markdown content={message.content} />}
            {message.streaming && <span className="stream-caret" aria-hidden="true" />}
          </>
        )}
        {message.stopped && <p className="mt-2 text-xs italic text-muted">Generation stopped.</p>}
        {message.error && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-rose-400/25 bg-rose-400/10 px-3.5 py-2.5 text-sm text-rose-600 dark:text-rose-300" role="alert">
            <AlertTriangle size={16} className="shrink-0" />
            <span className="min-w-0 flex-1">{message.error}</span>
            {!busy && (
              <button onClick={() => onRegenerate(message.id)} className="flex items-center gap-1.5 rounded-lg bg-rose-500/90 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500">
                <RefreshCw size={13} /> Retry
              </button>
            )}
          </div>
        )}
        {!message.streaming && (
          <div className="mt-2 flex items-center gap-0.5">
            <span className="mr-1 text-xs text-muted/80">{formatTime(message.createdAt)}</span>
            {message.content && <ActionButton label={copied ? 'Copied' : 'Copy response'} onClick={copy}>{copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}</ActionButton>}
            {isLast && !busy && !message.error && <ActionButton label="Regenerate response" onClick={() => onRegenerate(message.id)}><RefreshCw size={15} /></ActionButton>}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default memo(ChatMessage);
