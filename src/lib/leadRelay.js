import 'server-only';

export async function relay(request, endpoint, payload) {
  const base = process.env.LARAVEL_API_BASE_URL?.replace(/\/$/, '');
  const secret = process.env.SEO_RELAY_SECRET;
  if (!base || !secret) return Response.json({ message: 'Contact service is not configured. Please use our email address.' }, { status: 503 });
  // Rate limiting runs in Laravel; never trust browser-supplied IP headers here.
  const response = await fetch(`${base}/api/public/${endpoint}`, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(10000),
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-SEO-Relay-Secret': secret },
    body: JSON.stringify(payload),
  });
  if (endpoint === 'not-found') return new Response(null, { status: response.ok ? 204 : 400 });
  const data = await response.json().catch(() => ({}));
  return Response.json(response.ok ? { message: data.message } : { message: response.status === 422 ? data.message || 'Please check your form.' : 'Unable to send your message. Please try again.', errors: response.status === 422 ? data.errors : undefined }, { status: response.ok ? 201 : response.status === 422 || response.status === 429 ? response.status : 503 });
}

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin : new URL(request.url).origin;
  return Boolean(origin && origin === configuredOrigin);
}
