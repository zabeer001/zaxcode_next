import { MAX_AUDIO_BYTES, readLimitedBody, validateChatFields, sameChatOrigin } from '@/lib/supportChat';

export const runtime = 'nodejs';

export async function POST(request) {
  if (!sameChatOrigin(request, process.env.NEXT_PUBLIC_SITE_URL)) return Response.json({ message: 'Invalid origin.' }, { status: 403 });
  const base = process.env.LARAVEL_API_BASE_URL?.replace(/\/$/, '');
  const secret = process.env.CHAT_RELAY_SECRET || process.env.SEO_RELAY_SECRET;
  if (!base || !secret) return Response.json({ message: 'Chat is not configured. Please contact our team.' }, { status: 503 });
  let forwarding = false;
  try {
    const type = request.headers.get('content-type') || '';
    const body = await readLimitedBody(request, type.startsWith('multipart/form-data') ? MAX_AUDIO_BYTES + 16384 : 12000);
    let message = '', file = null, conversation = '';
    if (type.startsWith('multipart/form-data')) {
      const form = await new Response(body, { headers: { 'Content-Type': type } }).formData();
      message = form.get('message') ?? '';
      conversation = form.get('conversation') ?? '';
      const candidate = form.get('file');
      if (candidate && typeof candidate !== 'string') file = candidate;
      else if (candidate) return Response.json({ message: 'Invalid audio file.' }, { status: 422 });
    } else if (type.startsWith('application/json')) {
      const data = JSON.parse(new TextDecoder().decode(body));
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new SyntaxError();
      message = data.message ?? '';
      conversation = data.conversation ?? '';
    } else return Response.json({ message: 'Use JSON or form-data.' }, { status: 415 });
    const error = validateChatFields(message, file, conversation);
    if (error) return Response.json({ message: error }, { status: 422 });
    const form = new FormData();
    if (file) form.set('file', file, file.name);
    else form.set('message', message.trim());
    if (conversation) form.set('conversation', conversation);
    forwarding = true;
    const response = await fetch(`${base}/api/public/chat`, {
      method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(235000),
      headers: { Accept: 'application/json', 'X-Chat-Relay-Secret': secret }, body: form,
    });
    const data = await response.json().catch(() => ({}));
    const queued = response.status === 202 && data.status === 'queued' && typeof data.request_id === 'string' && typeof data.conversation === 'string';
    if (response.ok && !queued && (typeof data.answer !== 'string' || typeof data.conversation !== 'string')) return Response.json({ message: 'Our assistant is temporarily unavailable. Please retry.' }, { status: 503 });
    const status = queued ? 202 : response.ok ? 200 : [401, 403].includes(response.status) ? 503
      : [413, 422, 429].includes(response.status) ? response.status : 503;
    const payload = queued
      ? { request_id: data.request_id, status: 'queued', conversation: data.conversation, brand: data.brand, input_type: data.input_type, expires_at: data.expires_at, poll_after: 2 }
      : response.ok
      ? { answer: data.answer, question: data.question, brand: data.brand, input_type: data.input_type, conversation: data.conversation }
      : { message: status === 503 ? 'Our assistant is temporarily unavailable. Please retry or contact our team.' : data.message || 'Please check your message.' };
    return Response.json(payload, { status, headers: { 'Cache-Control': 'no-store', ...(status === 429 ? { 'Retry-After': response.headers.get('retry-after') || '5' } : {}) } });
  } catch (error) {
    if (error instanceof RangeError) return Response.json({ message: 'Request is too large.' }, { status: 413 });
    if (error instanceof SyntaxError || (error instanceof TypeError && !forwarding)) return Response.json({ message: 'Invalid chat request.' }, { status: 422 });
    return Response.json({ message: 'Unable to reach our assistant. Please retry or contact our team.' }, { status: 503 });
  }
}
