import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applySeoOverride, resolveRedirect, sitemapEntries } from '../src/lib/seoPolicy.js';

const base = { title: 'Original', description: 'Original description', alternates: { canonical: '/blog/guide' }, openGraph: { type: 'article', authors: ['Zabeer'], images: [{ url: '/default.png' }], publishedTime: '2026-01-01' }, twitter: { card: 'summary_large_image' } };

test('managed metadata preserves article fields and aligns canonical, social, and indexing overrides', () => {
  const result = applySeoOverride(base, { title: 'ERP Guide', description: 'A useful guide', canonical: 'https://zaxcode.com/erp', noindex: true, nofollow: true, social_image: 'https://zaxcode.com/erp.png' }, '/blog/guide');
  assert.deepEqual(result.title, { absolute: 'ERP Guide | Zaxcode' });
  assert.equal(result.alternates.canonical, result.openGraph.url);
  assert.equal(result.openGraph.type, 'article');
  assert.deepEqual(result.openGraph.authors, ['Zabeer']);
  assert.equal(result.openGraph.publishedTime, '2026-01-01');
  assert.equal(result.robots.index, false);
  assert.equal(result.robots.follow, false);
  assert.deepEqual(result.twitter.images, ['https://zaxcode.com/erp.png']);
});

test('metadata fallback keeps defaults and avoids repeated branding', () => {
  assert.equal(applySeoOverride(base, undefined, '/blog/guide'), base);
  assert.equal(applySeoOverride(base, { title: 'Guide | Zaxcode' }, '/blog/guide').title.absolute, 'Guide | Zaxcode');
});

test('sitemap excludes noindex pages, redirected paths, and alternate canonical URLs', () => {
  const pages = [{ path: '/' }, { path: '/private', noindex: true }, { path: '/old' }, { path: '/duplicate', canonical: 'https://zaxcode.com/' }, { path: '/blog/guide', canonical: 'https://zaxcode.com/blog/guide', updated_at: '2026-11-30T00:00:00Z' }];
  assert.deepEqual(sitemapEntries(pages, [{ source: '/old' }], 'https://zaxcode.com'), [{ url: 'https://zaxcode.com/' }, { url: 'https://zaxcode.com/blog/guide', lastModified: '2026-11-30T00:00:00Z' }]);
});

test('redirect resolution collapses chains and rejects loops or external destinations', () => {
  assert.deepEqual(resolveRedirect([{ source: '/a', target: '/b', status: 301 }, { source: '/b', target: '/c', status: 308 }], '/a'), { target: '/c', status: 308 });
  assert.equal(resolveRedirect([{ source: '/a', target: '/b' }, { source: '/b', target: '/a' }], '/a'), null);
  for (const target of ['https://evil.example', '//evil.example', '/\\evil.example', '/a?next=evil']) assert.equal(resolveRedirect([{ source: '/a', target }], '/a'), null);
  assert.equal(resolveRedirect([], '/a'), null);
});
