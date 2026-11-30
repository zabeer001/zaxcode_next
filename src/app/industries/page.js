import SchemaMarkup from '@/components/seo/SchemaMarkup';
import CatalogPage from '@/components/marketing/CatalogPage';
import { industries } from '@/data/marketing';
import { managedMetadata } from '@/lib/seo';

const pageDefaults = ({ title: 'Industries Zaxcode Supports', description: 'Practical websites, platforms, and business systems for startups, service teams, education, commerce, professional teams, and growing brands.', path: '/industries' });
export async function generateMetadata() { return managedMetadata(pageDefaults); }

export default function IndustriesPage() {
  return <><SchemaMarkup path="/industries" /><CatalogPage catalogType="industries" eyebrow="Industries" title="Industries Zaxcode Supports" description={pageDefaults.description} items={industries} /></>;
}
