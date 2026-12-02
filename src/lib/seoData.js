import 'server-only';
import { unstable_cache } from 'next/cache';

const apiBase = process.env.LARAVEL_API_BASE_URL?.replace(/\/$/, '');

const cachedManifest = unstable_cache(async () => {
  if (!apiBase) throw new Error('LARAVEL_API_BASE_URL is not configured.');
  const response = await fetch(`${apiBase}/api/public/seo`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`SEO service returned ${response.status}.`);
  const data = await response.json();
  if (!Array.isArray(data.pages) || !Array.isArray(data.redirects) || !data.settings) throw new Error('SEO service returned an invalid manifest.');
  return data;
}, ['seo-manifest-v1', apiBase || 'unconfigured'], { revalidate: 60, tags: ['seo'] });

export async function getSeoManifest({ required = false } = {}) {
  try {
    // Cache validated data only. Failed refreshes do not replace the last successful manifest.
    return await cachedManifest();
  } catch (error) {
    if (required) throw error;
    console.error('SEO configuration unavailable; using page defaults.');
    return { pages: [], redirects: [], settings: {} };
  }
}

export const getCaseStudies = unstable_cache(async () => {
  if (!apiBase) throw new Error('LARAVEL_API_BASE_URL is not configured.');
  const response = await fetch(`${apiBase}/api/public/case-studies`, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('Case studies are temporarily unavailable.');
  const data = await response.json();
  if (!Array.isArray(data)) throw new Error('Invalid case study response.');
  return data;
}, ['case-studies-v1', apiBase || 'unconfigured'], { revalidate: 60, tags: ['seo'] });
