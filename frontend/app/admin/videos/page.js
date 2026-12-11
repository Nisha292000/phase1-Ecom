'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { API_BASE_URL } from '@/lib/api';
import AdminVideosTab from '@/components/admin/AdminVideosTab';
import { PageLoader, useToast, showErrorToast } from '@/components/common';

export default function AdminVideosPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  const loadVideos = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/videos/admin`, {
        headers: getAuthHeaders(),
      });

      if (res.status === 401) {
        localStorage.removeItem('adminToken');
        router.replace('/admin/login');
        return;
      }

      const json = await res.json();
      setVideos(json.data || []);
    } catch (err) {
      showErrorToast(toast, err, 'Failed to load videos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVideos();
  }, []);

  if (loading) {
    return <PageLoader message="Loading shoppable videos..." />;
  }

  return (
    <AdminVideosTab
      videos={videos}
      onRefresh={loadVideos}
      getAuthHeaders={getAuthHeaders}
    />
  );
}
