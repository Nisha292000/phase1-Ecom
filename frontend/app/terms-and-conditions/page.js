import React from 'react';
import { FileCheck, Truck, RefreshCw, ShoppingBag, AlertTriangle } from 'lucide-react';
import { fetchStoreSettings } from '../../lib/api';
import PolicyPageLayout from '../../components/PolicyPageLayout';

export const metadata = {
  title: 'Terms & Conditions | Direct Store',
  description: 'Understand the terms of ordering, delivery, and exchange for our store.',
};

export default async function TermsAndConditionsPage() {
  const settings = await fetchStoreSettings();
  const storeName = settings?.storeName || 'Bharat Wholesale & Retail Store';
  const email = settings?.contactEmail || 'sales@bharatwholesale.com';
  const phone = settings?.helplinePhone || '+919876543210';

  return (
    <PolicyPageLayout
      badgeIcon={FileCheck}
      badgeText="Transparent Buying Terms"
      title="Terms & Conditions"
      subtitle={`Effective for all purchases and enquiries made on ${storeName}`}
      customContent={settings?.termsAndConditionsContent}
    >
      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-blue-600" />
          1. Catalog Accuracy & Variant Selection
        </h2>
        <p>
          We strive to display exact colors, dimensions, and specifications for all products across footwear, fashion apparel, fragrances, and automotive accessories.
        </p>
        <p className="text-xs text-slate-600">
          Please verify your selected size (e.g. Footwear 7, 8, 9 or Clothing S, M, L) or fragrance volume (50ml, 100ml) prior to confirming your order on WhatsApp. Minor color variations may occur due to device display settings.
        </p>
      </section>

      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Truck className="w-4 h-4 text-emerald-600" />
          2. Order Confirmation & Delivery
        </h2>
        <p>
          Orders are confirmed once details and delivery address are verified via our official WhatsApp or phone support.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
          <li>Standard dispatch takes place within 24 to 48 business hours after confirmation.</li>
          <li>Tracking IDs will be shared directly on WhatsApp upon shipment.</li>
          <li>Cash on Delivery (COD) and UPI payments are accepted as agreed during WhatsApp conversation.</li>
        </ul>
      </section>

      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-amber-600" />
          3. Exchange & Damage Policy
        </h2>
        <p>
          In the rare event that an item arrives damaged or the size does not fit, you may request an exchange within 48 hours of parcel delivery.
        </p>
        <p className="text-xs text-slate-600">
          Items must remain unworn and in original condition with tags and packaging intact. Please share an unboxing video on our WhatsApp support for rapid verification.
        </p>
      </section>

      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-purple-600" />
          4. Customer Support & Inquiries
        </h2>
        <p>
          For any clarifications or bulk purchase terms, contact:
        </p>
        <div className="text-xs bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
          <p><strong>Store:</strong> {storeName}</p>
          <p><strong>Support Email:</strong> {email}</p>
          <p><strong>Helpline Phone:</strong> {phone}</p>
        </div>
      </section>
    </PolicyPageLayout>
  );
}
