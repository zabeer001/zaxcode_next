import Link from 'next/link';
import NotFoundTracker from '@/components/seo/NotFoundTracker';
export default function NotFound() {
  return <section className="mx-auto max-w-3xl py-36"><NotFoundTracker /><h1 className="text-5xl font-bold">Page not found</h1><p className="mt-6">This page may have moved. Explore our services or contact us for help.</p><Link href="/services" className="btn btn-primary mt-8">Explore services</Link></section>;
}
