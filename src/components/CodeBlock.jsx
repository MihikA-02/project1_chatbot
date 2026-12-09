import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import oneDark from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark';
import js from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx';
import ts from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java';
import c from 'react-syntax-highlighter/dist/esm/languages/prism/c';
import cpp from 'react-syntax-highlighter/dist/esm/languages/prism/cpp';
import csharp from 'react-syntax-highlighter/dist/esm/languages/prism/csharp';
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go';
import rust from 'react-syntax-highlighter/dist/esm/languages/prism/rust';
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import markdown from 'react-syntax-highlighter/dist/esm/languages/prism/markdown';
import php from 'react-syntax-highlighter/dist/esm/languages/prism/php';
import { copyToClipboard } from '../utils/chatHelpers';

const langs = { javascript: js, jsx, typescript: ts, tsx, python, bash, json, css, markup, java, c, cpp, csharp, go, rust, sql, yaml, markdown, php };
Object.entries(langs).forEach(([name, grammar]) => SyntaxHighlighter.registerLanguage(name, grammar));

const ALIASES = { js: 'javascript', ts: 'typescript', py: 'python', sh: 'bash', shell: 'bash', zsh: 'bash', html: 'markup', xml: 'markup', svg: 'markup', yml: 'yaml', md: 'markdown', 'c++': 'cpp', 'c#': 'csharp', cs: 'csharp', rs: 'rust', golang: 'go' };

export default function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);
  const label = (language || 'text').toLowerCase();
  const lang = ALIASES[label] || label;
  const known = lang in langs;

  const copy = async () => {
    if (await copyToClipboard(code)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="group/code my-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0B0E1B] shadow-soft">
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.03] px-4 py-2">
        <span className="font-mono text-xs text-slate-400">{label}</span>
        <button
          onClick={copy}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Copy code"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy code'}
        </button>
      </div>
      {known ? (
        <SyntaxHighlighter
          language={lang}
          style={oneDark}
          PreTag="div"
          customStyle={{ margin: 0, padding: '1rem 1.1rem', background: 'transparent', fontSize: '0.84rem', lineHeight: 1.65, overflowX: 'auto' }}
          codeTagProps={{ style: { fontFamily: 'JetBrains Mono, ui-monospace, monospace' } }}
        >
          {code}
        </SyntaxHighlighter>
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-[0.84rem] leading-relaxed text-slate-200"><code>{code}</code></pre>
      )}
    </div>
  );
}
