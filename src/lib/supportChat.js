export const MAX_CHAT_BYTES = 2000;
export const MAX_AUDIO_BYTES = 8 * 1024 * 1024;

function pollPause(milliseconds, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
    const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(); }, milliseconds);
    function abort() { clearTimeout(timer); signal?.removeEventListener('abort', abort); reject(new DOMException('Aborted', 'AbortError')); }
    signal?.addEventListener('abort', abort, { once: true });
  });
}

export async function waitForChatAnswer(ticket, { signal, onStatus = () => {}, pollDelay = 2000 } = {}) {
  const deadline = Date.parse(ticket.expires_at || '') || Date.now() + 30 * 60 * 1000;
  while (Date.now() < deadline) {
    let response;
    try {
      response = await fetch('/api/chat/status', { method: 'POST', signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ request_id: ticket.request_id, conversation: ticket.conversation }) });
    } catch (error) {
      if (signal?.aborted || error.name === 'AbortError') throw error;
      onStatus('reconnecting'); await pollPause(pollDelay, signal); continue;
    }
    const data = await response.json().catch(() => ({}));
    if ([404, 422, 413].includes(response.status)) throw new Error(data.message || 'This question is unavailable. Please start a new chat.');
    if (!response.ok) { onStatus('reconnecting'); await pollPause(pollDelay, signal); continue; }
    if (data.status === 'completed') {
      if (typeof data.answer !== 'string' || typeof data.question !== 'string') throw new Error('The assistant returned an invalid answer.');
      return data;
    }
    if (data.status === 'failed') throw new Error(data.message || 'Unable to complete this question. Please try again.');
    onStatus(data.status === 'processing' ? 'processing' : 'queued');
    await pollPause(pollDelay, signal);
  }
  throw new Error('This question expired in the queue. Please send it again.');
}

export function sameChatOrigin(request, configuredSiteUrl) {
  try {
    const expected = new URL(configuredSiteUrl || request.url).origin;
    return request.headers.get('origin') === expected;
  } catch { return false; }
}

export function supportBrand(backendUrl, localBrand) {
  let host = '';
  try { host = new URL(backendUrl).hostname.toLowerCase(); } catch { /* invalid configuration */ }
  if (host === 'api.glifnode.com') return 'glifnode';
  if (host === 'api.zaxcode.com') return 'zaxcode';
  if (['localhost', '127.0.0.1', 'host.docker.internal', '::1', '[::1]'].includes(host)
    && ['zaxcode', 'glifnode'].includes(localBrand)) return localBrand;
  return null;
}

export function validateChatFields(message, file, conversation) {
  if (typeof message !== 'string' || typeof conversation !== 'string') return 'Invalid chat fields.';
  if (new TextEncoder().encode(message.trim()).length > MAX_CHAT_BYTES) return 'Please keep your question within 2000 bytes.';
  if (conversation.length > 2048) return 'Invalid conversation. Start a new chat.';
  if (Boolean(message.trim()) === Boolean(file)) return 'Send either a question or an audio file.';
  if (file && (!file.size || file.size > MAX_AUDIO_BYTES)) return 'Please upload a nonempty audio file under 8 MiB.';
  if (file && !['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/ogg', 'audio/mp4', 'audio/aac', 'audio/webm', 'audio/amr', 'video/webm'].includes(file.type)) return 'Please select a supported audio file.';
  return null;
}

export async function readLimitedBody(request, limit) {
  if (Number(request.headers.get('content-length') || 0) > limit) throw new RangeError('Request is too large.');
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const chunks = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) { await reader.cancel(); throw new RangeError('Request is too large.'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const output = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { output.set(chunk, offset); offset += chunk.length; }
  return output;
}
