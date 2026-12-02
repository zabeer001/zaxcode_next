'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Paperclip, Send, X, Plus, LoaderCircle } from 'lucide-react';
import { validateChatFields, waitForChatAnswer } from '@/lib/supportChat';

export default function SupportChat({ brand = 'zaxcode' }) {
  const name = brand === 'glifnode' ? 'Glifnode' : 'Zaxcode';
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [conversation, setConversation] = useState('');
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState('processing');
  const [error, setError] = useState('');
  const input = useRef(null), fileInput = useRef(null), bottom = useRef(null), controller = useRef(null);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [messages, busy]);
  useEffect(() => () => controller.current?.abort(), []);

  useEffect(() => {
    let pending;
    try { pending = JSON.parse(sessionStorage.getItem(`support-pending-${brand}`) || 'null'); } catch { return; }
    if (!pending?.request_id || !pending?.conversation) return;
    const active = new AbortController(); controller.current = active;
    setConversation(pending.conversation); setMessages([{ role: 'user', content: pending.label || 'Your queued question' }]);
    setBusy(true); setPhase('queued');
    waitForChatAnswer(pending, { signal: active.signal, onStatus: setPhase })
      .then((data) => { setMessages((items) => [...items, { role: 'assistant', content: data.answer, transcript: data.input_type === 'audio' ? data.question : null }]); try { sessionStorage.removeItem(`support-pending-${brand}`); } catch { /* optional persistence */ } })
      .catch((failure) => { if (failure.name !== 'AbortError') { setError(failure.message); try { sessionStorage.removeItem(`support-pending-${brand}`); } catch { /* optional persistence */ } } })
      .finally(() => { if (!active.signal.aborted) setBusy(false); });
    return () => active.abort();
  }, [brand]);

  async function send(event) {
    event.preventDefault();
    if (busy) return;
    const problem = validateChatFields(message, file, conversation);
    if (problem) { setError(problem); return; }
    setError(''); setBusy(true); setPhase('processing');
    const outgoing = { role: 'user', content: file ? `Audio: ${file.name}` : message.trim() };
    setMessages((items) => [...items, outgoing]);
    const form = new FormData();
    if (file) form.set('file', file);
    else form.set('message', message.trim());
    if (conversation) form.set('conversation', conversation);
    controller.current = new AbortController();
    try {
      const response = await fetch('/api/chat', { method: 'POST', body: form, signal: controller.current.signal });
      let data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Please retry shortly.');
      if (response.status === 202 && data.request_id && data.conversation) {
        const ticket = { ...data, label: file ? 'Audio question' : message.trim() };
        setConversation(ticket.conversation); setPhase('queued');
        try { sessionStorage.setItem(`support-pending-${brand}`, JSON.stringify(ticket)); } catch { /* browser storage may be disabled */ }
        data = await waitForChatAnswer(ticket, { signal: controller.current.signal, onStatus: setPhase });
        try { sessionStorage.removeItem(`support-pending-${brand}`); } catch { /* optional persistence */ }
      } else {
        if (typeof data.conversation !== 'string') throw new Error('The assistant returned an invalid response. Please retry.');
        setConversation(data.conversation);
      }
      if (typeof data.answer !== 'string') throw new Error('The assistant returned an invalid response. Please retry.');
      setMessages((items) => [...items, { role: 'assistant', content: data.answer, transcript: file ? data.question : null }]);
      setMessage(''); setFile(null); if (fileInput.current) fileInput.current.value = '';
    } catch (failure) {
      if (failure.name !== 'AbortError') {
        try { sessionStorage.removeItem(`support-pending-${brand}`); } catch { /* optional persistence */ }
        setError(failure.message || 'Unable to send. Please retry.');
        setMessages((items) => items.slice(0, -1));
      }
    } finally { setBusy(false); }
  }

  return <div className="fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)]">
    {open && <section id="support-chat" aria-label={`${name} AI support`} className="mb-3 flex h-[min(36rem,75dvh)] w-[24rem] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl">
      <header className="flex items-center justify-between border-b border-base-300 bg-base-200 px-4 py-3">
        <div><h2 className="font-semibold">{name} assistant</h2><p className="text-xs opacity-65">AI support · Software, automation & services</p></div>
        <div className="flex gap-1"><button type="button" disabled={busy} aria-label="Start a new chat" onClick={() => { setMessages([]); setConversation(''); setError(''); }} className="btn btn-ghost btn-sm btn-square"><Plus size={18} /></button><button type="button" aria-label="Close chat" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm btn-square"><X size={18} /></button></div>
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto p-4" role="log" aria-live="polite" aria-relevant="additions">
        {!messages.length && <div className="rounded-xl bg-base-200 p-4 text-sm"><p className="font-medium">How can we help your business?</p><p className="mt-2 opacity-75">{brand === 'glifnode' ? 'Ask about AI automation, SEO, digital marketing or software for your business.' : 'Ask about AI automation, software engineering, IoT or business systems.'}</p><p className="mt-2 text-xs opacity-60">Write in English or Bangla, or upload an audio message. AI answers can make mistakes.</p></div>}
        {messages.map((item, index) => <div key={index} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${item.role === 'user' ? 'bg-primary text-primary-content' : 'bg-base-200'}`}>{item.transcript && <p className="mb-2 border-b border-base-300 pb-2 text-xs opacity-65">Heard: {item.transcript}</p>}{item.content}</div></div>)}
        {busy && <div role="status" className="flex items-center gap-2 text-sm opacity-60"><LoaderCircle size={16} className="animate-spin" />{phase === 'queued' ? 'Your question is in the queue…' : phase === 'reconnecting' ? 'Reconnecting to your queued answer…' : 'Preparing your answer…'}</div>}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="border-t border-base-300 p-3">
        {error && <p role="alert" className="mb-2 text-xs text-error">{error}</p>}
        {file && <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-base-200 px-2 py-1 text-xs"><span className="truncate">{file.name}</span><button type="button" disabled={busy} aria-label="Remove audio" onClick={() => { setFile(null); if (fileInput.current) fileInput.current.value = ''; }}><X size={14} /></button></div>}
        <div className="flex items-end gap-2"><input ref={fileInput} type="file" accept="audio/*,video/webm" className="hidden" onChange={(event) => { const selected = event.target.files?.[0] || null; const problem = selected ? validateChatFields('', selected, conversation) : null; if (problem) { setError(problem); event.target.value = ''; return; } setFile(selected); if (selected) setMessage(''); setError(''); }} />
          <button type="button" disabled={busy} aria-label="Attach audio file" onClick={() => fileInput.current?.click()} className="btn btn-ghost btn-square btn-sm"><Paperclip size={18} /></button>
          <textarea ref={input} aria-label="Your question" disabled={busy || Boolean(file)} value={message} maxLength={2000} rows={2} placeholder={file ? 'Audio ready to send' : 'Ask a question…'} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (message.trim() || file) event.currentTarget.form.requestSubmit(); } }} className="textarea textarea-bordered min-h-12 flex-1 resize-none text-sm" />
          <button type="submit" disabled={busy || (!message.trim() && !file)} aria-label="Send message" className="btn btn-primary btn-square"><Send size={18} /></button>
        </div>
      </form>
    </section>}
    <div className="flex justify-end"><button type="button" aria-label={open ? 'Hide support chat' : 'Chat with us'} aria-expanded={open} aria-controls="support-chat" onClick={() => setOpen((value) => !value)} className="btn btn-primary rounded-full shadow-lg"><MessageCircle size={20} />Chat with us</button></div>
  </div>;
}
