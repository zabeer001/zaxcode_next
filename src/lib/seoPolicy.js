// Pure SEO policies shared by server metadata, sitemap generation, and redirects.
export function applySeoOverride(metadata, override, path, defaultImage) {
  if (!override) return metadata;
  const title = override.title || (typeof metadata.title === 'string' ? metadata.title : metadata.title?.absolute) || 'Zaxcode';
  const description = override.description || metadata.description;
  const canonical = override.canonical || path;
  const images = override.social_image ? [{ url: override.social_image, alt: title }] : metadata.openGraph?.images || [defaultImage];
  return {
    ...metadata,
    title: { absolute: title.endsWith(' | Zaxcode') ? title : `${title} | Zaxcode` },
    description,
    alternates: { canonical },
    robots: { index: !override.noindex, follow: !override.nofollow, 'max-image-preview': 'large' },
    openGraph: { ...metadata.openGraph, title, description, url: canonical, images },
    twitter: { ...metadata.twitter, title, description, images: images.map((image) => typeof image === 'string' ? image : image.url) },
  };
}

export function sitemapEntries(pages, redirects, siteUrl) {
  const redirected = new Set(redirects.map((entry) => entry.source));
  return pages.filter((page) => !page.noindex && !redirected.has(page.path) && (!page.canonical || page.canonical.replace(/\/$/, '') === `${siteUrl}${page.path}`.replace(/\/$/, ''))).map((page) => ({
    url: `${siteUrl}${page.path}`,
    ...(page.updated_at ? { lastModified: page.updated_at } : {}),
  }));
}

export function resolveRedirect(redirects, source) {
  if (!Array.isArray(redirects)) return null;
  let cursor = source;
  let status = 301;
  const seen = new Set();
  while (true) {
    const redirect = redirects.find((entry) => entry.source === cursor);
    if (!redirect) break;
    if (seen.has(cursor) || !/^\/(?:[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*)?$/.test(redirect.target)) return null;
    seen.add(cursor);
    cursor = redirect.target;
    status = redirect.status === 308 ? 308 : 301;
  }
  return cursor !== source ? { target: cursor, status } : null;
}
