'use client';

import React, { useState, useEffect } from 'react';
import {
  Save,
  PlusCircle,
  Trash2,
  Truck,
  RotateCcw,
  ShieldCheck,
  Percent,
  Banknote,
  Sliders,
  Sparkles,
  Calculator,
  CheckCircle2,
  Store,
  Phone,
  Mail,
  MapPin,
  Share2,
  HelpCircle,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import { FormInput, FormTextarea, FormToggle } from '@/components/admin/AdminFormControls';
import ImageUploadField from '@/components/admin/ImageUploadField';
import SectionIconPicker from '@/components/admin/SectionIconPicker';
import { PageLoader, useToast, showSuccessToast, showErrorToast, ButtonSpinner } from '@/components/common';

export default function AdminSettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form State
  const [settings, setSettings] = useState({
    storeName: '',
    storeLogo: '',
    storeFavicon: '',
    storeTagline: '',
    storeMode: 'retail',
    showTopBar: true,
    topBarLeft: '',
    topBarCenter: '',
    topBarRight: '',
    uspItems: [],
    showPdpBadges: true,
    pdpBadges: [
      { text: 'Doorstep Delivery Pan India', icon: 'truck' },
      { text: '100% Quality Checked', icon: 'shield' },
      { text: 'Easy Exchange Support', icon: 'returns' },
      { text: 'Direct Wholesale Rates', icon: 'sparkles' },
    ],
    whatsappNumber: '',
    whatsappDefaultMessage: '',
    helplinePhone: '',
    contactEmail: '',
    physicalAddress: '',
    footerAbout: '',
    socialLinks: {
      instagram: '',
      facebook: '',
      youtube: '',
      twitter: '',
      linkedin: '',
    },
    // Shipping Rules
    shippingMode: 'threshold',
    flatShippingRate: 60,
    percentageShippingRate: 5,
    freeShippingThreshold: 999,
    // Order Policies
    codEnabled: true,
    returnWindowDays: 7,
    // Global Home Section Festive Icon
    sectionIcon: '',
    sectionIconColor: 'rose',
    sectionIconOnCategories: false,
    // GST & Invoice Legal Configuration (Dynamic)
    gstNumber: '',
    panNumber: '',
    storeState: 'Delhi',
    defaultGstRate: 18,
    defaultHsnCode: '8708',
    invoicePrefix: 'INV',
    invoiceTerms: '1. All product prices are inclusive of applicable GST under Indian GST Law.\n2. Goods once sold can be returned or exchanged within the return window as per store policy.\n3. This is a computer-generated tax invoice and does not require a physical signature.',
    authorizedSignatory: 'Authorized Signatory',
  });

  // Simulator Cart Amount for live test calculation
  const [simulatorCartAmount, setSimulatorCartAmount] = useState(750);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/settings`);
      const json = await res.json();
      if (json.data) {
        setSettings((prev) => ({
          ...prev,
          ...json.data,
          flatShippingRate: Number(json.data.flatShippingRate ?? 60),
          percentageShippingRate: Number(json.data.percentageShippingRate ?? 5),
          freeShippingThreshold: Number(json.data.freeShippingThreshold ?? 999),
          returnWindowDays: Number(json.data.returnWindowDays ?? 7),
          codEnabled: json.data.codEnabled !== false,
          sectionIcon: json.data.sectionIcon || '',
          sectionIconColor: json.data.sectionIconColor || 'rose',
          sectionIconOnCategories: Boolean(json.data.sectionIconOnCategories),
          gstNumber: json.data.gstNumber || '',
          panNumber: json.data.panNumber || '',
          storeState: json.data.storeState || 'Delhi',
          defaultGstRate: Number(json.data.defaultGstRate ?? 18),
          defaultHsnCode: json.data.defaultHsnCode || '8708',
          invoicePrefix: json.data.invoicePrefix || 'INV',
          invoiceTerms: json.data.invoiceTerms || '1. All product prices are inclusive of applicable GST under Indian GST Law.\n2. Goods once sold can be returned or exchanged within the return window as per store policy.\n3. This is a computer-generated tax invoice and does not require a physical signature.',
          authorizedSignatory: json.data.authorizedSignatory || 'Authorized Signatory',
          socialLinks: { ...prev.socialLinks, ...(json.data.socialLinks || {}) },
        }));
      }
    } catch (err) {
      showErrorToast(toast, err, 'Failed to load store settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...settings,
        flatShippingRate: Math.max(0, Number(settings.flatShippingRate) || 0),
        percentageShippingRate: Math.max(0, Math.min(100, Number(settings.percentageShippingRate) || 0)),
        freeShippingThreshold: Math.max(0, Number(settings.freeShippingThreshold) || 0),
        returnWindowDays: Math.max(0, Number(settings.returnWindowDays) || 0),
        codEnabled: Boolean(settings.codEnabled),
        sectionIcon: typeof settings.sectionIcon === 'string' ? settings.sectionIcon.trim() : '',
        sectionIconColor: settings.sectionIconColor || 'rose',
        sectionIconOnCategories: Boolean(settings.sectionIconOnCategories),
      };

      const res = await fetch(`${API_BASE_URL}/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to update settings');

      // Update state with returned data
      if (json.data) {
        setSettings((prev) => ({
          ...prev,
          ...json.data,
          socialLinks: { ...prev.socialLinks, ...(json.data.socialLinks || {}) },
        }));
      }

      showSuccessToast(toast, 'Settings updated successfully!');
    } catch (err) {
      showErrorToast(toast, err, 'Save Settings Failed');
    } finally {
      setSaving(false);
    }
  };

  // USP Trust Badges Helpers
  const handleAddUspItem = () => {
    if ((settings.uspItems || []).length >= 5) {
      showErrorToast(toast, new Error('Maximum 5 USP badges are allowed.'));
      return;
    }
    const newItem = { title: 'New Trust Badge', subtitle: 'Short description', icon: 'offer' };
    setSettings({ ...settings, uspItems: [...(settings.uspItems || []), newItem] });
  };

  const handleUpdateUspItem = (index, field, value) => {
    const updated = [...(settings.uspItems || [])];
    updated[index] = { ...updated[index], [field]: value };
    setSettings({ ...settings, uspItems: updated });
  };

  const handleRemoveUspItem = (index) => {
    const updated = (settings.uspItems || []).filter((_, idx) => idx !== index);
    setSettings({ ...settings, uspItems: updated });
  };

  // PDP Badges Helpers
  const handleAddPdpBadge = () => {
    const currentList = settings.pdpBadges || [];
    if (currentList.length >= 4) {
      showErrorToast(toast, new Error('Maximum 4 PDP badges are allowed.'));
      return;
    }
    const newBadge = { text: 'New Trust Guarantee', icon: 'shield' };
    setSettings({ ...settings, pdpBadges: [...currentList, newBadge] });
  };

  const handleUpdatePdpBadge = (index, field, value) => {
    const updated = [...(settings.pdpBadges || [])];
    updated[index] = { ...updated[index], [field]: value };
    setSettings({ ...settings, pdpBadges: updated });
  };

  const handleRemovePdpBadge = (index) => {
    const updated = (settings.pdpBadges || []).filter((_, idx) => idx !== index);
    setSettings({ ...settings, pdpBadges: updated });
  };

  if (loading) {
    return <PageLoader message="Loading settings..." />;
  }

  return (
    <form onSubmit={handleSaveSettings} className="space-y-8 w-full pb-16">
      {/* Top Header Card with Save Action */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Store Settings & Customization
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure store branding, WhatsApp & helpline numbers, USP badges, and support channels.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50 shrink-0"
        >
          {saving ? (
            <ButtonSpinner size="sm" text="Saving Settings..." />
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save All Settings</span>
            </>
          )}
        </button>
      </div>

      {/* SECTION 3: STORE BRANDING & MEDIA */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Store Branding & Media
            </h2>
            <p className="text-xs text-slate-500">
              Set business name, tagline, store logo, and browser favicon icons.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="Business / Store Name"
            required
            value={settings.storeName}
            onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
            placeholder="e.g. DeopersIndia"
          />

          <FormInput
            label="Store Tagline"
            placeholder="e.g. Shop Smart • Live Better"
            value={settings.storeTagline}
            onChange={(e) => setSettings({ ...settings, storeTagline: e.target.value })}
          />

          <ImageUploadField
            label="Store Logo"
            sublabel="Upload store logo image (auto-compressed & cloud-optimized)"
            multiple={false}
            maxWidth={600}
            maxHeight={600}
            folder="ecommerce/settings"
            value={settings.storeLogo}
            onChange={(img) => setSettings({ ...settings, storeLogo: img })}
          />

          <ImageUploadField
            label="Browser Favicon / Tab Icon"
            sublabel="Square tab icon (auto-compressed & cloud-optimized)"
            multiple={false}
            maxWidth={256}
            maxHeight={256}
            folder="ecommerce/settings"
            value={settings.storeFavicon}
            onChange={(img) => setSettings({ ...settings, storeFavicon: img })}
          />
        </div>
      </div>

      {/* SECTION 4: CONTACT INFORMATION & WAREHOUSE ADDRESS */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
            <Phone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Contact Channels & Warehouse Address
            </h2>
            <p className="text-xs text-slate-500">
              WhatsApp ordering channels, customer care numbers, emails, physical address, and social links.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormInput
            label="WhatsApp Order Receiving Number (With Country Code)"
            required
            placeholder="919876543210"
            value={settings.whatsappNumber}
            onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
            helperText="Number where WhatsApp orders and inquiries are sent."
          />

          <FormInput
            label="WhatsApp Pre-Filled Message Prefix"
            value={settings.whatsappDefaultMessage}
            onChange={(e) => setSettings({ ...settings, whatsappDefaultMessage: e.target.value })}
            placeholder="Hello! I would like to order this item:"
          />

          <FormInput
            label="Helpline Phone"
            value={settings.helplinePhone}
            onChange={(e) => setSettings({ ...settings, helplinePhone: e.target.value })}
            placeholder="+919876543210"
          />

          <FormInput
            label="Customer Support Email"
            value={settings.contactEmail}
            onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
            placeholder="support@yourstore.com"
          />

          <FormTextarea
            label="Physical Store / Warehouse Address"
            rows={2}
            value={settings.physicalAddress}
            onChange={(e) => setSettings({ ...settings, physicalAddress: e.target.value })}
            placeholder="Warehouse Address, City, State, Pincode"
          />

          <FormTextarea
            label="Footer 'About Store' Summary"
            rows={2}
            value={settings.footerAbout}
            onChange={(e) => setSettings({ ...settings, footerAbout: e.target.value })}
            placeholder="Brief description of your store shown in footer"
          />

          {/* Social Links */}
          <div className="md:col-span-2 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              Social Media Profiles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <FormInput
                label="Instagram URL"
                placeholder="https://instagram.com/yourstore"
                value={settings.socialLinks?.instagram || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                  })
                }
              />
              <FormInput
                label="Facebook URL"
                placeholder="https://facebook.com/yourstore"
                value={settings.socialLinks?.facebook || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, facebook: e.target.value },
                  })
                }
              />
              <FormInput
                label="YouTube URL"
                placeholder="https://youtube.com/@yourstore"
                value={settings.socialLinks?.youtube || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, youtube: e.target.value },
                  })
                }
              />
              <FormInput
                label="Twitter / X URL"
                placeholder="https://x.com/yourstore"
                value={settings.socialLinks?.twitter || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, twitter: e.target.value },
                  })
                }
              />
              <FormInput
                label="LinkedIn URL"
                placeholder="https://linkedin.com/company/yourstore"
                value={settings.socialLinks?.linkedin || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                  })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5: TOP ANNOUNCEMENT BAR MANAGER */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 border border-cyan-100">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Top Announcement Bar
              </h2>
              <p className="text-xs text-slate-500">
                Control visibility and messages displayed in the top banner above header.
              </p>
            </div>
          </div>
          <FormToggle
            label="Show Top Bar"
            checked={settings.showTopBar !== false}
            onChange={(e) => setSettings({ ...settings, showTopBar: e.target.checked })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormInput
            label="Left Announcement (Delivery)"
            value={settings.topBarLeft || ''}
            onChange={(e) => setSettings({ ...settings, topBarLeft: e.target.value })}
            placeholder="e.g. Free Shipping on Orders Above ₹499"
          />
          <FormInput
            label="Center Announcement (Return Policy)"
            value={settings.topBarCenter || ''}
            onChange={(e) => setSettings({ ...settings, topBarCenter: e.target.value })}
            placeholder="e.g. Easy Returns | 7 Days Return Policy"
          />
          <FormInput
            label="Right Announcement (Security)"
            value={settings.topBarRight || ''}
            onChange={(e) => setSettings({ ...settings, topBarRight: e.target.value })}
            placeholder="e.g. 100% Secure Payments"
          />
        </div>
      </div>

      {/* SECTION 6: HOMEPAGE USP TRUST BADGES MANAGER */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Homepage USP Trust Badges ({settings.uspItems?.length || 0}/5)
              </h2>
              <p className="text-xs text-slate-500">
                Manage up to 5 trust badges shown below the hero slider (Pan-India Dispatch, Quality Checked, Direct Wholesale, 24/7 Support).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddUspItem}
            disabled={(settings.uspItems || []).length >= 5}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all disabled:opacity-40 cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Badge</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(settings.uspItems || []).map((item, idx) => (
            <div
              key={idx}
              className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2 relative group shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Badge #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveUspItem(idx)}
                  className="text-slate-400 hover:text-red-500 p-1 rounded-md transition-colors cursor-pointer"
                  title="Remove badge"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <input
                type="text"
                placeholder="Title (e.g. Free Delivery)"
                value={item.title}
                onChange={(e) => handleUpdateUspItem(idx, 'title', e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
              />

              <input
                type="text"
                placeholder="Subtitle (e.g. On orders ₹499+)"
                value={item.subtitle}
                onChange={(e) => handleUpdateUspItem(idx, 'subtitle', e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-600"
              />

              <select
                value={item.icon}
                onChange={(e) => handleUpdateUspItem(idx, 'icon', e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700"
              >
                <option value="truck">🚚 Truck (Delivery)</option>
                <option value="returns">🔄 Returns (Exchange)</option>
                <option value="shield">🛡️ Shield (Security)</option>
                <option value="support">🎧 Support (Helpline)</option>
                <option value="star">⭐ Star (Trusted / Reviews)</option>
                <option value="offer">🏷️ Offer (Deals)</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 7: GLOBAL HOME SECTION FESTIVE ICON */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Global Home Section Icon (Festival / Occasion)
            </h2>
            <p className="text-xs text-slate-500">
              Add one festive icon here and it will apply automatically to all special sections on the homepage. Leave as "No Icon" for clean text headings.
            </p>
          </div>
        </div>

        <SectionIconPicker
          icon={settings.sectionIcon || ''}
          iconColor={settings.sectionIconColor || 'rose'}
          applyToCategories={Boolean(settings.sectionIconOnCategories)}
          onChangeIcon={(val) => setSettings((prev) => ({ ...prev, sectionIcon: val }))}
          onChangeIconColor={(val) => setSettings((prev) => ({ ...prev, sectionIconColor: val }))}
          onChangeApplyToCategories={(checked) =>
            setSettings((prev) => ({ ...prev, sectionIconOnCategories: checked }))
          }
        />
      </div>

      {/* SECTION 8: INVOICE & TAX CONFIGURATION (GST & LEGAL) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0 border border-blue-100">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Invoice & Tax Configuration (GST & Legal)
              </h2>
              <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">
                Option A: GST Inclusive
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Control dynamic business details printed on customer invoices. All product prices on the website are inclusive of GST.
            </p>
          </div>
        </div>

        {/* GST Model Notice */}
        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="font-bold text-slate-800 block">
              Standard Indian E-Commerce Model (Amazon / Meesho Style)
            </span>
            <p className="text-[11px] text-slate-500">
              Customer sees the exact same price on catalog, PDP, and checkout (GST is never added on top). Taxable Amount, CGST, SGST/IGST, and shipping GST are calculated internally on invoices.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <FormInput
            label="GSTIN / GST Number"
            name="gstNumber"
            value={settings.gstNumber || ''}
            onChange={(e) => setSettings({ ...settings, gstNumber: e.target.value.toUpperCase() })}
            placeholder="e.g. 07AAAAA0000A1Z5"
            helperText="Optional. If left blank, GSTIN row is hidden on the invoice."
          />

          <FormInput
            label="Business PAN Number"
            name="panNumber"
            value={settings.panNumber || ''}
            onChange={(e) => setSettings({ ...settings, panNumber: e.target.value.toUpperCase() })}
            placeholder="e.g. ABCDE1234F"
            helperText="Optional business identification."
          />

          <FormInput
            label="Seller State (Place of Supply)"
            name="storeState"
            value={settings.storeState || ''}
            onChange={(e) => setSettings({ ...settings, storeState: e.target.value })}
            placeholder="e.g. Delhi"
            helperText="Deliveries within this state will charge CGST + SGST. Deliveries to other states will charge IGST."
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Default GST Rate (%)
            </label>
            <select
              value={settings.defaultGstRate || 18}
              onChange={(e) => setSettings({ ...settings, defaultGstRate: Number(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500"
            >
              <option value={0}>0% (Exempt)</option>
              <option value={5}>5% (Essential Goods)</option>
              <option value={12}>12% (Standard 1)</option>
              <option value={18}>18% (Standard Retail / Automotive - Default)</option>
              <option value={28}>28% (Luxury Goods)</option>
            </select>
            <p className="text-[11px] text-slate-500">Internal tax rate for calculating taxable value and GST breakdown.</p>
          </div>

          <FormInput
            label="Default HSN / SAC Code"
            name="defaultHsnCode"
            value={settings.defaultHsnCode || ''}
            onChange={(e) => setSettings({ ...settings, defaultHsnCode: e.target.value })}
            placeholder="e.g. 8708"
            helperText="Printed on itemized invoice rows (e.g. 8708 for Auto Accessories)."
          />

          <FormInput
            label="Invoice Number Prefix"
            name="invoicePrefix"
            value={settings.invoicePrefix || ''}
            onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value.toUpperCase() })}
            placeholder="e.g. INV"
            helperText="Prefix for auto-generated invoice numbers (e.g. INV-261127-1001)."
          />

          <div className="md:col-span-2 lg:col-span-3">
            <FormInput
              label="Authorized Signatory Label"
              name="authorizedSignatory"
              value={settings.authorizedSignatory || ''}
              onChange={(e) => setSettings({ ...settings, authorizedSignatory: e.target.value })}
              placeholder="e.g. Authorized Signatory for DeopersIndia"
              helperText="Printed above the signature line at the bottom of the invoice."
            />
          </div>

          <div className="md:col-span-2 lg:col-span-3">
            <FormTextarea
              label="Invoice Terms & Declaration"
              name="invoiceTerms"
              value={settings.invoiceTerms || ''}
              onChange={(e) => setSettings({ ...settings, invoiceTerms: e.target.value })}
              rows={3}
              placeholder="1. All product prices are inclusive of GST..."
              helperText="Legal terms and declaration printed at the bottom of customer invoices."
            />
          </div>
        </div>
      </div>

      {/* Floating / Bottom Save Bar */}
      <div className="sticky bottom-4 z-20 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200 p-4 shadow-lg flex items-center justify-between gap-4">
        <p className="text-xs text-slate-600 font-medium hidden sm:block">
          Ensure you save your changes before leaving this page.
        </p>
        <div className="flex items-center gap-3 ml-auto">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <ButtonSpinner size="sm" text="Saving Settings..." />
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save All Settings</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
