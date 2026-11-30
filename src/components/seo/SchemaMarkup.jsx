import { getSeoManifest } from '@/lib/seoData';
import { serializeJsonLd } from '@/lib/seo';

export default async function SchemaMarkup({ path, fallback }) {
  const { pages } = await getSeoManifest();
  const schema = pages.find((page) => page.path === path)?.schema || fallback;
  return schema ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} /> : null;
}
