import { relay, sameOrigin } from '@/lib/leadRelay';

export async function POST(request) {
  if (!sameOrigin(request)) return Response.json({ message: 'Invalid origin.' }, { status: 403 });
  if (Number(request.headers.get('content-length') || 0) > 20000) return Response.json({ message: 'Message is too large.' }, { status: 413 });
  try {
    const payload = await request.json();
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return Response.json({ message: 'Invalid form.' }, { status: 422 });
    if (JSON.stringify(payload).length > 20000) return Response.json({ message: 'Message is too large.' }, { status: 413 });
    return await relay(request, 'contact', payload);
  } catch { return Response.json({ message: 'Unable to send your message. Please retry or email us.' }, { status: 503 }); }
}
