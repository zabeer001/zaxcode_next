import Attribution from '@/components/seo/Attribution';
import { getSeoManifest } from '@/lib/seoData';
import Tracking from '@/components/seo/Tracking';
import { Space_Grotesk } from 'next/font/google';
import './globals.css';
import SiteFooter from '@/components/SiteFooter';
import SiteNavbar from '@/components/SiteNavbar';
import SupportChat from '@/components/SupportChat';
import { supportBrand } from '@/lib/supportChat';
import { defaultDescription, defaultSocialImage, siteName, siteUrl } from '@/lib/seo';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' });
const baseMetadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Zaxcode | Web Development & Digital Products', template: '%s | Zaxcode' },
  description: defaultDescription,
  applicationName: siteName,
  category: 'technology',
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  openGraph: { siteName, locale: 'en_BD', type: 'website', title: 'Zaxcode | Web Development & Digital Products', description: defaultDescription, url: '/', images: [defaultSocialImage] },
  twitter: { card: 'summary_large_image', title: 'Zaxcode | Web Development & Digital Products', description: defaultDescription, images: [defaultSocialImage.url] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
};

export async function generateMetadata() {
  const { settings } = await getSeoManifest();
  return { ...baseMetadata, verification: { google: settings.google_verification || undefined, other: settings.bing_verification ? { 'msvalidate.01': settings.bing_verification } : {} } };
}

export default async function RootLayout({ children }) {
  const { settings } = await getSeoManifest();
  return <html lang="en" className={spaceGrotesk.variable} suppressHydrationWarning>
    <body data-theme="zaxcode" className="overflow-x-hidden bg-base-100 text-base-content" suppressHydrationWarning>
      <Attribution /><Tracking settings={settings} /><SiteNavbar />
      <main className="relative mx-auto min-h-screen max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">{children}</main>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><SiteFooter /></div>
      {supportBrand(process.env.LARAVEL_API_BASE_URL, process.env.AI_BRAND) && <SupportChat brand={supportBrand(process.env.LARAVEL_API_BASE_URL, process.env.AI_BRAND)} />}
    </body>
  </html>;
}
