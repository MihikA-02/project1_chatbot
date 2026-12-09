import { useCallback, useMemo, useRef, useState } from 'react';
import useLocalStorage from './useLocalStorage';
import { streamChat } from '../services/chatApi';
import { makeTitle, uid } from '../utils/chatHelpers';
import { MAX_CONTEXT_MESSAGES } from '../config';

/** Messages sent to the API: only the most recent turns, skipping empty/failed ones. */
const buildContext = (messages) =>
  messages
    .filter((m) => m.content?.trim() && !m.error)
    .slice(-MAX_CONTEXT_MESSAGES)
    .map(({ role, content }) => ({ role, content }));

export default function useChat({ settings }) {
  const [conversations, setConversations] = useLocalStorage('aura.conversations.v1', []);
  const [activeId, setActiveId] = useLocalStorage('aura.activeId.v1', null);
  const [isStreaming, setIsStreaming] = useState(false);

  const abortRef = useRef(null);
  const streamingRef = useRef(false);
  const convsRef = useRef(conversations);
  convsRef.current = conversations;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;

  const sorted = useMemo(() => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt), [conversations]);
  const activeConv = useMemo(() => conversations.find((c) => c.id === activeId) ?? null, [conversations, activeId]);

  const patchConv = useCallback(
    (id, fn) => setConversations((prev) => prev.map((c) => (c.id === id ? fn(c) : c))),
    [setConversations],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  /** Stream an assistant reply for `history` into conversation `convId`. */
  const generate = useCallback(
    async (convId, history) => {
      const assistantId = uid();
      const controller = new AbortController();
      abortRef.current = controller;
      streamingRef.current = true;
      setIsStreaming(true);

      patchConv(convId, (c) => ({
        ...c,
        updatedAt: Date.now(),
        messages: [...c.messages, { id: assistantId, role: 'assistant', content: '', createdAt: Date.now(), streaming: true }],
      }));
      const patchMsg = (fn) =>
        patchConv(convId, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === assistantId ? fn(m) : m)) }));

      // Batch tokens into one state update per animation frame.
      let buffer = '';
      let raf = null;
      const flush = () => {
        raf = null;
        if (!buffer) return;
        const chunk = buffer;
        buffer = '';
        patchMsg((m) => ({ ...m, content: m.content + chunk }));
      };

      const s = settingsRef.current;
      try {
        await streamChat({
          messages: buildContext(history),
          model: s.model,
          temperature: s.temperature,
          maxTokens: s.maxTokens,
          signal: controller.signal,
          onToken: (t) => {
            buffer += t;
            if (raf === null) raf = requestAnimationFrame(flush);
          },
        });
        if (raf !== null) cancelAnimationFrame(raf);
        flush();
        patchMsg((m) => ({ ...m, streaming: false }));
      } catch (err) {
        if (raf !== null) cancelAnimationFrame(raf);
        flush();
        if (err.name === 'AbortError') patchMsg((m) => ({ ...m, streaming: false, stopped: true }));
        else patchMsg((m) => ({ ...m, streaming: false, error: err.message || 'Something went wrong.' }));
      } finally {
        abortRef.current = null;
        streamingRef.current = false;
        setIsStreaming(false);
      }
    },
    [patchConv],
  );

  const send = useCallback(
    async (text) => {
      const content = text.trim();
      if (!content || streamingRef.current) return;
      const userMsg = { id: uid(), role: 'user', content, createdAt: Date.now() };
      const existing = convsRef.current.find((c) => c.id === activeIdRef.current);

      if (!existing) {
        const conv = { id: uid(), title: makeTitle(content), createdAt: Date.now(), updatedAt: Date.now(), messages: [userMsg] };
        setConversations((prev) => [conv, ...prev]);
        setActiveId(conv.id);
        await generate(conv.id, conv.messages);
      } else {
        const history = [...existing.messages, userMsg];
        patchConv(existing.id, (c) => ({ ...c, updatedAt: Date.now(), messages: history }));
        await generate(existing.id, history);
      }
    },
    [generate, patchConv, setActiveId, setConversations],
  );

  /** Regenerate (or retry) the last assistant reply. */
  const regenerate = useCallback(
    async (messageId) => {
      const conv = convsRef.current.find((c) => c.id === activeIdRef.current);
      if (!conv || streamingRef.current) return;
      const idx = conv.messages.findIndex((m) => m.id === messageId);
      if (idx < 1) return;
      const history = conv.messages.slice(0, idx);
      patchConv(conv.id, (c) => ({ ...c, messages: history }));
      await generate(conv.id, history);
    },
    [generate, patchConv],
  );

  /** Edit a user message: replaces it, drops everything after it, and re-asks. */
  const editMessage = useCallback(
    async (messageId, newText) => {
      const content = newText.trim();
      const conv = convsRef.current.find((c) => c.id === activeIdRef.current);
      if (!content || !conv || streamingRef.current) return;
      const idx = conv.messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;
      const history = [...conv.messages.slice(0, idx), { ...conv.messages[idx], content, edited: true }];
      patchConv(conv.id, (c) => ({ ...c, updatedAt: Date.now(), title: idx === 0 ? makeTitle(content) : c.title, messages: history }));
      await generate(conv.id, history);
    },
    [generate, patchConv],
  );

  // Leaving a conversation mid-stream cancels it; the partial reply is kept.
  const newChat = useCallback(() => { stop(); setActiveId(null); }, [stop, setActiveId]);
  const selectChat = useCallback((id) => { stop(); setActiveId(id); }, [stop, setActiveId]);
  const renameChat = useCallback(
    (id, title) => { const t = title.trim(); if (t) patchConv(id, (c) => ({ ...c, title: t })); },
    [patchConv],
  );
  const deleteChat = useCallback(
    (id) => {
      if (id === activeIdRef.current) { stop(); setActiveId(null); }
      setConversations((prev) => prev.filter((c) => c.id !== id));
    },
    [stop, setActiveId, setConversations],
  );
  const clearAll = useCallback(() => { stop(); setActiveId(null); setConversations([]); }, [stop, setActiveId, setConversations]);

  return { conversations: sorted, activeConv, activeId, isStreaming, send, stop, regenerate, editMessage, newChat, selectChat, renameChat, deleteChat, clearAll };
}
