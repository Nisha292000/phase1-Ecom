import React from 'react';
import { fetchStoreSettings } from '../../lib/api';
import ContactClient from '../../components/ContactClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata() {
  const settings = await fetchStoreSettings();
  const storeName = settings?.storeName || 'Store';
  return {
    title: `Contact Us | Customer Support & Assistance - ${storeName}`,
    description: `Contact ${storeName} for order status, product specifications, bulk orders, and customer support. Reach out via email, phone, or message.`,
  };
}

export default async function ContactPage() {
  const settings = await fetchStoreSettings();

  return <ContactClient settings={settings} />;
}
