import { connection } from 'next/server';
import { sitemapEntries } from '@/lib/seoPolicy';
import { getSeoManifest } from '@/lib/seoData';
import { siteUrl } from '@/lib/seo';

export default async function sitemap() {
  // Read the live inventory at request time so image builds do not require the VPS.
  await connection();
  // Throw on an upstream failure: never publish a successful but truncated sitemap.
  // Next's data cache retains successful manifests during background revalidation.
  const { pages, redirects } = await getSeoManifest({ required: true });
  return sitemapEntries(pages, redirects, siteUrl);
}
