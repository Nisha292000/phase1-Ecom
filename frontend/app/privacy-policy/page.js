import React from 'react';
import { Shield, Lock, Eye, FileText, Phone } from 'lucide-react';
import { fetchStoreSettings } from '../../lib/api';
import PolicyPageLayout from '../../components/PolicyPageLayout';

export const metadata = {
  title: 'Privacy Policy | Direct Store',
  description: 'Learn how your personal details and WhatsApp communications are protected.',
};

export default async function PrivacyPolicyPage() {
  const settings = await fetchStoreSettings();
  const storeName = settings?.storeName || 'Bharat Wholesale & Retail Store';
  const email = settings?.contactEmail || 'sales@bharatwholesale.com';
  const phone = settings?.helplinePhone || '+919876543210';

  return (
    <PolicyPageLayout
      badgeIcon={Shield}
      badgeText="Customer Data Protection"
      title="Privacy Policy"
      subtitle={`Last updated: October 2026 | Effective for all customers of ${storeName}`}
      customContent={settings?.privacyPolicyContent}
    >
      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Eye className="w-4 h-4 text-blue-600" />
          1. Information We Collect
        </h2>
        <p>
          When you browse our catalog or place an order via WhatsApp or phone call, we collect information necessary to fulfill your request. This includes:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600">
          <li>Your full name and contact telephone/WhatsApp number.</li>
          <li>Shipping address and pincode for courier delivery.</li>
          <li>Selected product specifications, such as shoe size, apparel size, color, or perfume volume.</li>
          <li>Order communication history exchanged directly with our customer support agents.</li>
        </ul>
      </section>

      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Lock className="w-4 h-4 text-emerald-600" />
          2. How We Use and Protect Your Data
        </h2>
        <p>
          Your details are used solely to package, dispatch, and track your consignments, and to communicate order updates directly to your WhatsApp or phone.
        </p>
        <p className="font-semibold text-slate-900">
          We respect your privacy: We never sell, rent, or trade your personal data to third-party marketing companies.
        </p>
      </section>

      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-purple-600" />
          3. WhatsApp & Direct Communication
        </h2>
        <p>
          By initiating contact or placing orders through our official WhatsApp button, you consent to receive direct conversational messages regarding order confirmation, tracking IDs, and delivery updates.
        </p>
      </section>

      <section className="space-y-3 bg-white p-6 rounded-2xl border border-slate-200">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Phone className="w-4 h-4 text-blue-600" />
          4. Contact Our Privacy Officer
        </h2>
        <p>
          If you have questions about our data handling policies, please reach out to us at:
        </p>
        <div className="text-xs bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-1">
          <p><strong>Business:</strong> {storeName}</p>
          <p><strong>Email:</strong> {email}</p>
          <p><strong>Helpline:</strong> {phone}</p>
        </div>
      </section>
    </PolicyPageLayout>
  );
}
