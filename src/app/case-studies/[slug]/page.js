import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCaseStudies } from '@/lib/seoData';
import { managedMetadata, siteUrl } from '@/lib/seo';
import SchemaMarkup from '@/components/seo/SchemaMarkup';

async function findCase(slug) {
  const item = (await getCaseStudies()).find((entry) => entry.slug === slug);
  if (!item) notFound();
  return item;
}
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const item = await findCase(slug);
  return managedMetadata({ title: item.title, description: item.summary, path: `/case-studies/${item.slug}` });
}
export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  const item = await findCase(slug);
  const url = `${siteUrl}/case-studies/${item.slug}`;
  const schema = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: item.title, description: item.summary, url, datePublished: item.published_at, dateModified: item.updated_at, author: { '@type': 'Organization', name: 'Zaxcode', url: siteUrl }, ...(item.image_url ? { image: item.image_url } : {}) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl }, { '@type': 'ListItem', position: 2, name: 'Case Studies', item: `${siteUrl}/case-studies` }, { '@type': 'ListItem', position: 3, name: item.title, item: url }] },
  ] };
  return <article className="mx-auto max-w-4xl pb-24 pt-32"><SchemaMarkup path={`/case-studies/${item.slug}`} fallback={schema} /><nav aria-label="Breadcrumb"><Link className="text-sm font-semibold opacity-60" href="/case-studies">All case studies</Link></nav><h1 className="mt-8 text-4xl font-bold leading-tight sm:text-6xl">{item.title}</h1><p className="mt-6 text-xl leading-8 opacity-65">{item.summary}</p>{item.image_url && <img src={item.image_url} alt={item.image_alt || ''} width={1200} height={675} className="mt-10 aspect-video w-full rounded-3xl object-cover" fetchPriority="high" />}{item.results?.length > 0 && <section aria-label="Project results" className="my-10 grid gap-4 sm:grid-cols-3">{item.results.map((result, index) => <div key={index} className="rounded-2xl border border-base-300 bg-base-200 p-5"><p className="text-2xl font-bold">{result.value}</p><p className="mt-2 text-sm opacity-65">{result.label}</p>{result.evidence_url && <a className="link mt-3 inline-block text-xs" href={result.evidence_url} target="_blank" rel="noreferrer">View evidence</a>}</div>)}</section>}<div className="blog-content mt-12" dangerouslySetInnerHTML={{ __html: item.content_html }} />{item.related_services?.length > 0 && <section className="mt-12 border-t border-base-300 pt-8"><h2 className="text-xl font-bold">Related services</h2><div className="mt-5 flex flex-wrap gap-3">{item.related_services.map((service) => <Link key={service} href={`/services/${service}`} className="btn btn-outline btn-sm capitalize">{service.replaceAll('-', ' ')}</Link>)}</div></section>}<Link href="/contact" className="btn btn-primary mt-12 rounded-full">Discuss a similar project</Link></article>;
}
