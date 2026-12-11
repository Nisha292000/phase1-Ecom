import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ClientProviders from '../components/common/ClientProviders';
import { fetchStoreSettings, fetchCategories } from '../lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata() {
  const settings = await fetchStoreSettings();
  const storeName = settings?.storeName || 'DeopersIndia';
  const tagline = settings?.storeTagline || 'Shop Smart • Live Better';
  const iconUrl = settings?.storeFavicon || settings?.storeLogo || '/icon.svg';

  return {
    title: {
      default: `${storeName} - ${tagline}`,
      template: `%s | ${storeName}`,
    },
    description: settings?.footerAbout || 'Shop genuine products with unbeatable deals, fast delivery, and seamless online shopping.',
    icons: {
      icon: iconUrl,
      shortcut: iconUrl,
      apple: iconUrl,
    },
  };
}

export default async function RootLayout({ children }) {
  const [settings, categories] = await Promise.all([
    fetchStoreSettings(),
    fetchCategories(),
  ]);

  const faviconUrl = settings?.storeFavicon || settings?.storeLogo || '/icon.svg';

  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="icon" href={faviconUrl} sizes="any" />
        <link rel="apple-touch-icon" href={faviconUrl} />
        <link rel="preconnect" href="https://ecommerce-bp82.onrender.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ecommerce-bp82.onrender.com" />
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body className="min-h-full flex flex-col bg-white text-slate-900 font-sans selection:bg-[var(--theme-primary)] selection:text-white">
        <ClientProviders settings={settings}>
          <Navbar settings={settings} categories={categories} />
          <main className="flex-1 pb-16 md:pb-0">{children}</main>
          <Footer settings={settings} />
        </ClientProviders>
      </body>
    </html>
  );
}
