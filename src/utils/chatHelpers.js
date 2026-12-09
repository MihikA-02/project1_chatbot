export const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function makeTitle(text) {
  const line = text.trim().split('\n')[0].replace(/\s+/g, ' ');
  return line.length > 42 ? `${line.slice(0, 42).trimEnd()}…` : line || 'New chat';
}

export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/** Group conversations (already sorted newest-first) into Today / Yesterday / … buckets. */
export function groupByDate(conversations) {
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const day = 86_400_000;
  const buckets = [
    { label: 'Today', items: [] },
    { label: 'Yesterday', items: [] },
    { label: 'Previous 7 days', items: [] },
    { label: 'Older', items: [] },
  ];
  for (const c of conversations) {
    const age = startOfToday - c.updatedAt;
    if (age < 0) buckets[0].items.push(c);
    else if (age < day) buckets[1].items.push(c);
    else if (age < 7 * day) buckets[2].items.push(c);
    else buckets[3].items.push(c);
  }
  return buckets.filter((b) => b.items.length);
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

export function exportConversation(conv, format = 'md') {
  const when = (t) => new Date(t).toLocaleString();
  const turns = conv.messages.filter((m) => m.content);
  const body =
    format === 'md'
      ? `# ${conv.title}\n\n_Exported from AURA AI on ${when(Date.now())}_\n\n` +
        turns.map((m) => `## ${m.role === 'user' ? 'You' : 'AURA'}  \n<sub>${when(m.createdAt)}</sub>\n\n${m.content}`).join('\n\n---\n\n')
      : `${conv.title}\nExported from AURA AI on ${when(Date.now())}\n\n` +
        turns.map((m) => `[${when(m.createdAt)}] ${m.role === 'user' ? 'You' : 'AURA'}:\n${m.content}`).join('\n\n');
  const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${conv.title.replace(/[^\w\-]+/g, '_').slice(0, 40) || 'conversation'}.${format === 'md' ? 'md' : 'txt'}`;
  a.click();
  URL.revokeObjectURL(url);
}
