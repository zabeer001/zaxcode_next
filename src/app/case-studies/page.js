import { connection } from 'next/server';
import Link from 'next/link';
import { getCaseStudies } from '@/lib/seoData';
import { managedMetadata, siteUrl } from '@/lib/seo';
import SchemaMarkup from '@/components/seo/SchemaMarkup';

export async function generateMetadata() {
  return managedMetadata({ title: 'Case Studies', description: 'Explore the problems, solutions, and measurable results behind Zaxcode projects.', path: '/case-studies' });
}
export default async function CaseStudiesPage() {
  await connection();
  const cases = await getCaseStudies();
  const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Zaxcode Case Studies', url: `${siteUrl}/case-studies` };
  return <section className="pb-24 pt-32"><SchemaMarkup path="/case-studies" fallback={schema} /><header className="max-w-3xl"><p className="text-sm font-bold uppercase tracking-[0.2em] opacity-50">Work in practice</p><h1 className="mt-5 text-5xl font-bold sm:text-7xl">Problems solved.<br />Results explained.</h1><p className="mt-6 text-lg opacity-65">Explore the decisions, implementation, and measurable outcomes behind our projects.</p></header><div className="mt-14 grid gap-6 md:grid-cols-2">{cases.map((item) => <article key={item.id} className="overflow-hidden rounded-3xl border border-base-300 bg-base-200/40">{item.image_url && <img src={item.image_url} alt={item.image_alt || ''} width={1200} height={675} loading="lazy" className="aspect-video w-full object-cover" />}<div className="p-7"><h2 className="text-2xl font-bold"><Link href={`/case-studies/${item.slug}`}>{item.title}</Link></h2><p className="mt-4 leading-7 opacity-65">{item.summary}</p><Link className="btn btn-outline mt-6 rounded-full" href={`/case-studies/${item.slug}`}>Read case study</Link></div></article>)}</div>{!cases.length && <p className="mt-14 rounded-2xl border border-dashed border-base-300 p-10 opacity-60">Our case studies are being prepared. Contact us to discuss relevant project experience.</p>}</section>;
}
