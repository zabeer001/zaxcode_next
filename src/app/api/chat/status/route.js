import { readLimitedBody, sameChatOrigin } from '@/lib/supportChat';

export const runtime = 'nodejs';

export async function POST(request) {
  if (!sameChatOrigin(request, process.env.NEXT_PUBLIC_SITE_URL)) return Response.json({ message: 'Invalid origin.' }, { status: 403 });
  const base = process.env.LARAVEL_API_BASE_URL?.replace(/\/$/, '');
  const secret = process.env.CHAT_RELAY_SECRET || process.env.SEO_RELAY_SECRET;
  if (!base || !secret) return Response.json({ message: 'Chat is not configured.' }, { status: 503 });
  let forwarding = false;
  try {
    const body = await readLimitedBody(request, 4096);
    const data = JSON.parse(new TextDecoder().decode(body));
    if (!data || typeof data !== 'object' || typeof data.request_id !== 'string'
      || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.request_id)
      || typeof data.conversation !== 'string' || !data.conversation || data.conversation.length > 2048) {
      return Response.json({ message: 'Invalid queued request.' }, { status: 422 });
    }
    forwarding = true;
    const response = await fetch(`${base}/api/public/chat/${encodeURIComponent(data.request_id)}`, {
      cache: 'no-store', signal: AbortSignal.timeout(15000),
      headers: { Accept: 'application/json', 'X-Chat-Relay-Secret': secret, 'X-Chat-Conversation': data.conversation },
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const status = [404, 422, 429].includes(response.status) ? response.status : 503;
      return Response.json({ message: status === 404 ? 'Question not found. Please start a new chat.' : status === 422 ? 'Invalid conversation. Please start a new chat.' : 'Waiting for the assistant. Please retry shortly.' }, { status });
    }
    return Response.json({ request_id: result.request_id, status: result.status, brand: result.brand,
      input_type: result.input_type, question: result.question, answer: result.answer, message: result.message,
      expires_at: result.expires_at }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    const status = error instanceof RangeError ? 413 : !forwarding ? 422 : 503;
    return Response.json({ message: 'Unable to check this question yet.' }, { status });
  }
}
