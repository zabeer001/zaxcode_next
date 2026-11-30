import { relay, sameOrigin } from '@/lib/leadRelay';

export async function POST(request) {
  if (!sameOrigin(request)) return new Response(null, { status: 403 });
  try {
    const { path } = await request.json();
    if (typeof path !== 'string' || path.length > 255 || !/^\/(?:[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*)?$/.test(path)) return new Response(null, { status: 422 });
    return await relay(request, 'not-found', { path });
  } catch { return new Response(null, { status: 503 }); }
}
