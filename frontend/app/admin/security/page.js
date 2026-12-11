'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Save } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import { useToast, showSuccessToast, showErrorToast, ButtonSpinner } from '@/components/common';

export default function AdminSecurityPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    if (passwords.newPassword.length < 6) {
      showErrorToast(toast, new Error('New password must be at least 6 characters long.'));
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      showErrorToast(toast, new Error('New password and confirm password do not match.'));
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/auth/update-password`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to update password');
      }

      showSuccessToast(toast, 'Password updated successfully! Please log in again.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });

      setTimeout(() => {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('adminToken');
          localStorage.removeItem('adminUser');
        }
        router.replace('/admin/login');
      }, 2000);
    } catch (err) {
      showErrorToast(toast, err, 'Password Update Failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleUpdatePassword}
      className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 max-w-xl shadow-xs"
    >
      <div>
        <h2 className="text-base font-bold text-slate-900">Change Admin Password</h2>
        <p className="text-xs text-slate-500">
          Update your login credentials securely with 12-round bcrypt encryption.
        </p>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Current Password *
          </label>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            placeholder="••••••••••••"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            New Strong Password * (Min 6 chars)
          </label>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            placeholder="••••••••••••"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Confirm New Password *
          </label>
          <input
            type="password"
            required
            autoComplete="new-password"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            placeholder="••••••••••••"
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <ButtonSpinner size="sm" text="Encrypting & Updating..." />
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>Update Password</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
