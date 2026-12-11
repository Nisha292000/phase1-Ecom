'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';
import AdminSpecialSectionsTab from '@/components/admin/AdminSpecialSectionsTab';
import { PageLoader, useToast, showErrorToast } from '@/components/common';

export default function AdminSpecialSectionsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [specialSections, setSpecialSections] = useState([]);
  const [products, setProducts] = useState([]);
  const [storeSettings, setStoreSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const headers = getAuthHeaders();
      const [resSections, resProducts, resSettings] = await Promise.all([
        fetch(`${API_BASE_URL}/special-sections/admin/all`, { headers }).then((r) => {
          if (r.status === 401) {
            localStorage.removeItem('adminToken');
            router.replace('/admin/login');
            return { data: [] };
          }
          return r.json();
        }),
        fetch(`${API_BASE_URL}/products?limit=1000&admin=true`).then((r) => r.json()).catch(() => ({ data: [] })),
        fetch(`${API_BASE_URL}/settings`).then((r) => r.json()).catch(() => ({ data: null })),
      ]);

      setSpecialSections(resSections?.data || []);
      setProducts(resProducts?.data || []);
      setStoreSettings(resSettings?.data || null);
    } catch (err) {
      showErrorToast(toast, err, 'Failed to load special sections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return <PageLoader message="Loading special sections..." />;
  }

  return (
    <AdminSpecialSectionsTab
      specialSections={specialSections}
      products={products}
      storeSettings={storeSettings}
      onStoreSettingsUpdated={(nextSettings) => setStoreSettings(nextSettings)}
      onRefresh={loadData}
      getAuthHeaders={getAuthHeaders}
      setNotification={({ type, message }) => {
        if (!message) return;
        if (type === 'error') toast.error(message);
        else toast.success(message);
      }}
    />
  );
}
