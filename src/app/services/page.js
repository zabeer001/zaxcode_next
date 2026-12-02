import SchemaMarkup from '@/components/seo/SchemaMarkup';
import CatalogPage from '@/components/marketing/CatalogPage';
import { services } from '@/data/marketing';
import { managedMetadata } from '@/lib/seo';

const pageDefaults = ({ title: 'Explore Zaxcode Services', description: 'Web development, SaaS products, UI/UX design, automation, business systems, and custom ERP development.', path: '/services' });
export async function generateMetadata() { return managedMetadata(pageDefaults); }

export default function ServicesPage() {
  return <><SchemaMarkup path="/services" /><CatalogPage catalogType="services" eyebrow="Services" title="Explore Zaxcode Services" description={pageDefaults.description} items={services} /></>;
}
