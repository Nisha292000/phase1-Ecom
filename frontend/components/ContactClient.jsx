'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Headphones,
  ShieldCheck,
  User,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import Breadcrumb from './Breadcrumb';
import Badge from './Badge';
import Container from './Container';
import { API_BASE_URL } from '@/lib/api';
import { useToast, showSuccessToast, showErrorToast, ButtonSpinner } from './common';
import { capitalizeWords, capitalizeFirstLetter } from '@/lib/stringHelper';

const INQUIRY_TOPICS = [
  'General Inquiry',
  'Order Status & Tracking',
  'Product Specifications & Colors',
  'Bulk / Wholesale Orders',
  'Returns & Replacement',
  'Feedback & Suggestions',
];

export default function ContactClient({ settings }) {
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  const storeName = settings?.storeName || 'Store';
  const supportEmail = settings?.supportEmail || 'support@deopersindia.com';
  const supportPhone = settings?.supportPhone || settings?.whatsappNumber || '+91 98765 43210';
  const storeAddress = settings?.storeAddress || 'New Delhi, India';
  const whatsappNumber = settings?.whatsappNumber ? settings.whatsappNumber.replace(/[^0-9]/g, '') : '';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Client-side validations
    if (!formData.name.trim()) {
      showErrorToast(toast, new Error('Please enter your full name'));
      return;
    }

    if (!formData.email.trim()) {
      showErrorToast(toast, new Error('Please enter your email address'));
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      showErrorToast(toast, new Error('Please enter a valid email address'));
      return;
    }

    if (!formData.message.trim()) {
      showErrorToast(toast, new Error('Please enter your message'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          name: capitalizeWords(formData.name),
          subject: capitalizeFirstLetter(formData.subject),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.message || 'Failed to submit message');
      }

      showSuccessToast(toast, 'Your message has been sent successfully! Our team will get back to you shortly.');
      setSubmittedSuccess(true);
      setSubmittedData(json.data || { name: formData.name });
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'General Inquiry',
        message: '',
      });
    } catch (err) {
      showErrorToast(toast, err, 'Submission Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmittedSuccess(false);
    setSubmittedData(null);
  };

  return (
    <div className="py-4 sm:py-6 bg-slate-50/50">
      <Container className="space-y-4 sm:space-y-6">
        {/* Breadcrumb Navigation */}
        <Breadcrumb
          items={[
            { label: 'Home', href: '/' },
            { label: 'Contact Us' },
          ]}
        />

        {/* Header Hero Section */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <Badge variant="brand" size="md" className="font-bold">
            <Headphones className="w-3.5 h-3.5" />
            <span>Customer Support & Assistance</span>
          </Badge>
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-[#0B1528] tracking-tight">
            We&apos;d Love to Hear From You
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Have a question about bulk pricing, product specifications, or wholesale orders?
            Reach out through the form below or via direct channels.
          </p>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
          {/* Left Column: Direct Support Channels (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-base font-bold text-slate-900">Direct Support Channels</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Connect with our dedicated support representatives
                </p>
              </div>

              {/* Channel 1: Email */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0 border border-blue-100/70">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-900">Email Support</span>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-xs sm:text-sm text-blue-600 font-semibold hover:underline break-all"
                  >
                    {supportEmail}
                  </a>
                  <span className="block text-[11px] text-slate-400 mt-0.5">Replies within 24 business hours</span>
                </div>
              </div>

              {/* Channel 2: Phone & Call */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100/70">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-900">Phone Support</span>
                  <a
                    href={`tel:${supportPhone}`}
                    className="text-xs sm:text-sm text-slate-800 font-semibold hover:text-blue-600 transition-colors"
                  >
                    {supportPhone}
                  </a>
                  <span className="block text-[11px] text-slate-400 mt-0.5">Mon to Sat, 9:30 AM - 7:00 PM IST</span>
                </div>
              </div>

              {/* WhatsApp Direct Action Button */}
              {whatsappNumber && (
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                      `Hello ${storeName}, I have a query regarding products on your store.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Chat With Us on WhatsApp</span>
                  </a>
                </div>
              )}

              {/* Channel 3: Address */}
              <div className="flex items-start gap-3.5 pt-2 border-t border-slate-100">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 border border-purple-100/70">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-900">Head Office / Location</span>
                  <p className="text-xs text-slate-600 leading-relaxed mt-0.5 whitespace-pre-line">
                    {storeAddress}
                  </p>
                </div>
              </div>

              {/* Channel 4: Business Hours */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-100/70">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-slate-900">Operating Hours</span>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Monday – Saturday: 9:30 AM – 7:00 PM<br />
                    <span className="text-slate-400 text-[11px]">Sunday: Support Desk Closed</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Trust Assurance Card */}
            <div className="bg-blue-50/70 border border-blue-100 rounded-3xl p-5 flex items-center gap-3.5 text-blue-900">
              <ShieldCheck className="w-7 h-7 text-[#0066FF] shrink-0" />
              <div className="text-xs">
                <span className="font-bold block">100% Verified Inquiries</span>
                <span className="text-blue-700/80 text-[11px]">
                  All messages submitted here are directly routed to our store administration dashboard.
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form (7 Cols) */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs">
              {submittedSuccess ? (
                /* Success View */
                <div className="py-6 text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>

                  <div className="space-y-2 max-w-md mx-auto">
                    <h3 className="text-xl font-black text-slate-900">Message Received!</h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Thank you <span className="font-bold text-slate-900">{submittedData?.name || 'Customer'}</span>. Your inquiry has been successfully delivered to our store admin team. We will review your message and reply via email or phone shortly.
                    </p>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Send Another Message</span>
                    </button>
                    <Link
                      href="/"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all"
                    >
                      <span>Return to Home</span>
                    </Link>
                  </div>
                </div>
              ) : (
                /* Interactive Form View */
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="border-b border-slate-100 pb-3">
                    <h3 className="text-lg font-bold text-slate-900">Send Us a Message</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Fill out the form below and we will respond as soon as possible.
                    </p>
                  </div>

                  {/* Row 1: Full Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="name"
                          placeholder="e.g. Rahul Sharma"
                          value={formData.name}
                          onChange={handleChange}
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          name="email"
                          placeholder="e.g. rahul@example.com"
                          value={formData.email}
                          onChange={handleChange}
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all"
                        />
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Phone & Subject */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Phone / WhatsApp <span className="text-slate-400 font-normal normal-case">(optional)</span>
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          name="phone"
                          placeholder="e.g. 9876543210"
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all"
                        />
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                        Inquiry Topic <span className="text-rose-500">*</span>
                      </label>
                      <select
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all"
                      >
                        {INQUIRY_TOPICS.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Row 3: Message Textarea */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      name="message"
                      rows={5}
                      placeholder="Please tell us how we can help you with details..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0066FF] transition-all resize-y"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-[#0066FF] hover:bg-[#0052cc] text-white font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (
                      <ButtonSpinner size="sm" text="Sending Message..." />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
