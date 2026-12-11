'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';
import AdminBannersTab from '@/components/admin/AdminBannersTab';
import { PageLoader, useToast, showErrorToast } from '@/components/common';

export default function AdminBannersPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const loadBanners = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/banners/admin`, {
        headers: getAuthHeaders(),
      });

      if (res.status === 401) {
        localStorage.removeItem('adminToken');
        router.replace('/admin/login');
        return;
      }

      const json = await res.json();
      setBanners(json.data || []);
    } catch (err) {
      showErrorToast(toast, err, 'Failed to load banners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  if (loading) {
    return <PageLoader message="Loading banners..." />;
  }

  return (
    <AdminBannersTab
      banners={banners}
      onRefresh={loadBanners}
      getAuthHeaders={getAuthHeaders}
      setNotification={() => {}}
    />
  );
}
