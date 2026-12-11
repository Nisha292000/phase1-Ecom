'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  MessageSquare,
  Search,
  Filter,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Eye,
  ExternalLink,
  User,
  MessageCircle,
  Send,
  Check,
  Shield,
  FileText,
  Sparkles,
  X,
} from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';
import {
  PageLoader,
  useToast,
  showSuccessToast,
  showErrorToast,
  ButtonSpinner,
  Modal,
  EmptyState,
} from '@/components/common';

const STATUS_CONFIG = {
  new: {
    label: 'New Inquiry',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 ring-1 ring-amber-300/40',
    dotClass: 'bg-amber-500 animate-pulse',
  },
  in_progress: {
    label: 'In Progress',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 ring-1 ring-blue-300/40',
    dotClass: 'bg-blue-500',
  },
  resolved: {
    label: 'Resolved',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-1 ring-emerald-300/40',
    dotClass: 'bg-emerald-500',
  },
  closed: {
    label: 'Closed',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  },
};

export default function AdminContactsPage() {
  const { toast } = useToast();

  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    newCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
    closedCount: 0,
  });
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all, new, in_progress, resolved, closed
  const [unreadOnly, setUnreadOnly] = useState(false);

  // Modal & Selection State
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [modalStatus, setModalStatus] = useState('new');
  const [modalNotes, setModalNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // Action Loading states
  const [deletingId, setDeletingId] = useState(null);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  };

  // Fetch inquiries from backend
  const fetchInquiries = useCallback(
    async (isManual = false) => {
      try {
        if (isManual) setRefreshing(true);
        else setInitialLoading(true);

        const params = new URLSearchParams();
        params.set('limit', '200');
        if (statusFilter !== 'all') params.set('status', statusFilter);
        if (unreadOnly) params.set('isRead', 'false');
        if (searchQuery.trim()) params.set('q', searchQuery.trim());

        const res = await fetch(`${API_BASE_URL}/contact?${params.toString()}`, {
          headers: getAuthHeaders(),
        });
        const json = await res.json();

        if (!res.ok) {
          throw new Error(json.message || 'Failed to fetch inquiries');
        }

        setInquiries(json.data || []);
        if (json.stats) {
          setStats(json.stats);
        }
      } catch (err) {
        showErrorToast(toast, err, 'Error Loading Inquiries');
      } finally {
        setInitialLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, unreadOnly, searchQuery, toast]
  );

  useEffect(() => {
    fetchInquiries();
  }, [fetchInquiries]);

  // Open Inquiry Details Modal
  const handleOpenDetails = async (item) => {
    setSelectedInquiry(item);
    setModalStatus(item.status || 'new');
    setModalNotes(item.adminNotes || '');

    // If unread, mark it as read immediately on server
    if (!item.isRead) {
      try {
        await fetch(`${API_BASE_URL}/contact/${item._id}`, {
          headers: getAuthHeaders(),
        });

        // Update local state to mark read
        setInquiries((prev) =>
          prev.map((inq) => (inq._id === item._id ? { ...inq, isRead: true } : inq))
        );
        setStats((prev) => ({
          ...prev,
          unread: Math.max(0, (prev.unread || 1) - 1),
        }));
      } catch {
        // Silent fail on read status sync
      }
    }
  };

  const handleCloseModal = () => {
    setSelectedInquiry(null);
  };

  // Save Modal Status & Notes
  const handleSaveModalChanges = async () => {
    if (!selectedInquiry) return;
    setSavingNotes(true);
    try {
      const res = await fetch(`${API_BASE_URL}/contact/${selectedInquiry._id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          status: modalStatus,
          adminNotes: modalNotes,
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || 'Failed to save changes');
      }

      showSuccessToast(toast, 'Inquiry details updated successfully');

      // Update in local state
      setInquiries((prev) =>
        prev.map((inq) =>
          inq._id === selectedInquiry._id
            ? { ...inq, status: modalStatus, adminNotes: modalNotes }
            : inq
        )
      );
      setSelectedInquiry((prev) => (prev ? { ...prev, status: modalStatus, adminNotes: modalNotes } : null));
    } catch (err) {
      showErrorToast(toast, err, 'Update Failed');
    } finally {
      setSavingNotes(false);
    }
  };

  // Quick Change Status directly from table
  const handleQuickStatusChange = async (id, newStatus) => {
    setUpdatingStatusId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || 'Failed to update status');
      }

      showSuccessToast(toast, `Status updated to "${STATUS_CONFIG[newStatus]?.label || newStatus}"`);
      setInquiries((prev) =>
        prev.map((inq) => (inq._id === id ? { ...inq, status: newStatus } : inq))
      );
    } catch (err) {
      showErrorToast(toast, err, 'Update Failed');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Delete Inquiry
  const handleDeleteInquiry = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete inquiry from "${name}"?`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`${API_BASE_URL}/contact/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.message || 'Failed to delete inquiry');
      }

      showSuccessToast(toast, 'Inquiry deleted successfully');
      setInquiries((prev) => prev.filter((inq) => inq._id !== id));
      if (selectedInquiry?._id === id) {
        setSelectedInquiry(null);
      }
    } catch (err) {
      showErrorToast(toast, err, 'Delete Failed');
    } finally {
      setDeletingId(null);
    }
  };

  // Client-side instant filter fallback
  const filteredInquiries = useMemo(() => {
    return inquiries.filter((inq) => {
      if (statusFilter !== 'all' && inq.status !== statusFilter) return false;
      if (unreadOnly && inq.isRead) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = inq.name?.toLowerCase().includes(q);
        const matchesEmail = inq.email?.toLowerCase().includes(q);
        const matchesPhone = inq.phone?.toLowerCase().includes(q);
        const matchesSubject = inq.subject?.toLowerCase().includes(q);
        const matchesMsg = inq.message?.toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesPhone && !matchesSubject && !matchesMsg) {
          return false;
        }
      }
      return true;
    });
  }, [inquiries, statusFilter, unreadOnly, searchQuery]);

  if (initialLoading) {
    return <PageLoader text="Loading customer inquiries & messages..." />;
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/60 shadow-2xs">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Inquiries & Customer Messages
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review and respond to messages submitted via your storefront Contact Form.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => fetchInquiries(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all shadow-2xs active:scale-95 disabled:opacity-50 cursor-pointer"
            title="Refresh Inquiries"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-blue-600' : ''}`} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Inquiries */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Inquiries
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              {stats.total || inquiries.length}
            </span>
          </div>
        </div>

        {/* Unread / New */}
        <div
          onClick={() => {
            setUnreadOnly((prev) => !prev);
            setStatusFilter('all');
          }}
          className={`p-4 sm:p-5 rounded-2xl border shadow-xs flex items-center gap-3.5 cursor-pointer transition-all ${
            unreadOnly
              ? 'bg-amber-100/60 border-amber-400 ring-2 ring-amber-400/30'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200/60">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Unread Messages
              </span>
              {stats.unread > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              )}
            </div>
            <span className="text-xl sm:text-2xl font-black text-amber-600">
              {stats.unread || 0}
            </span>
          </div>
        </div>

        {/* In Progress */}
        <div
          onClick={() => {
            setStatusFilter(statusFilter === 'in_progress' ? 'all' : 'in_progress');
            setUnreadOnly(false);
          }}
          className={`p-4 sm:p-5 rounded-2xl border shadow-xs flex items-center gap-3.5 cursor-pointer transition-all ${
            statusFilter === 'in_progress'
              ? 'bg-blue-100/60 border-blue-400 ring-2 ring-blue-400/30'
              : 'bg-white border-slate-200 hover:border-blue-300'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-200/60">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              In Progress
            </span>
            <span className="text-xl sm:text-2xl font-black text-blue-600">
              {stats.inProgressCount || 0}
            </span>
          </div>
        </div>

        {/* Resolved */}
        <div
          onClick={() => {
            setStatusFilter(statusFilter === 'resolved' ? 'all' : 'resolved');
            setUnreadOnly(false);
          }}
          className={`p-4 sm:p-5 rounded-2xl border shadow-xs flex items-center gap-3.5 cursor-pointer transition-all ${
            statusFilter === 'resolved'
              ? 'bg-emerald-100/60 border-emerald-400 ring-2 ring-emerald-400/30'
              : 'bg-white border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/60">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Resolved & Done
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-600">
              {stats.resolvedCount || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none text-xs">
          {[
            { id: 'all', label: 'All Inquiries' },
            { id: 'new', label: 'New' },
            { id: 'in_progress', label: 'In Progress' },
            { id: 'resolved', label: 'Resolved' },
            { id: 'closed', label: 'Closed' },
          ].map((tab) => {
            const isActive = statusFilter === tab.id && !unreadOnly;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id);
                  setUnreadOnly(false);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setUnreadOnly((prev) => !prev)}
            className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
              unreadOnly
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/60'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Unread Only</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder="Search by name, email, phone, keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Inquiries Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Customer Inquiries ({filteredInquiries.length})
            </h3>
            {unreadOnly && (
              <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                Filtering Unread
              </span>
            )}
          </div>
          <span className="text-xs font-semibold text-slate-400">
            Real-time contact records
          </span>
        </div>

        {filteredInquiries.length === 0 ? (
          <EmptyState
            icon="message"
            title="No Contact Inquiries Found"
            description={
              searchQuery || statusFilter !== 'all' || unreadOnly
                ? 'No inquiries match your selected search or status filters.'
                : 'Customer inquiries submitted via the storefront Contact Us page will appear here.'
            }
            actionLabel={
              searchQuery || statusFilter !== 'all' || unreadOnly
                ? 'Clear Filters'
                : undefined
            }
            onAction={
              searchQuery || statusFilter !== 'all' || unreadOnly
                ? () => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setUnreadOnly(false);
                  }
                : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Customer Details</th>
                  <th className="py-3 px-4">Topic & Message</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInquiries.map((inq) => {
                  const initial = inq.name ? inq.name.charAt(0).toUpperCase() : '?';
                  const statusInfo = STATUS_CONFIG[inq.status] || STATUS_CONFIG.new;
                  const dateStr = inq.createdAt
                    ? new Date(inq.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '—';
                  const cleanPhone = inq.phone ? inq.phone.replace(/[^0-9]/g, '') : '';

                  return (
                    <tr
                      key={inq._id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        !inq.isRead ? 'bg-amber-50/30 font-medium' : ''
                      }`}
                    >
                      {/* Customer Details */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
                              {initial}
                            </div>
                            {!inq.isRead && (
                              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                              <span>{inq.name}</span>
                              {!inq.isRead && (
                                <span className="bg-amber-100 text-amber-800 text-[9px] font-black uppercase px-1.5 py-0.2 rounded">
                                  New
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5">
                              <a
                                href={`mailto:${inq.email}`}
                                className="hover:text-blue-600 transition-colors truncate max-w-[170px]"
                                title={`Email: ${inq.email}`}
                              >
                                {inq.email}
                              </a>
                            </div>
                            {inq.phone && (
                              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-0.5">
                                <a
                                  href={`tel:${inq.phone}`}
                                  className="hover:text-emerald-600 font-mono"
                                >
                                  {inq.phone}
                                </a>
                                {cleanPhone && (
                                  <a
                                    href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                                      `Hello ${inq.name}, we received your inquiry regarding "${inq.subject}".`
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-emerald-600 hover:text-emerald-700"
                                    title="Reply on WhatsApp"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Topic & Message */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-bold text-slate-800 text-xs">
                          {inq.subject || 'General Inquiry'}
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                          {inq.message}
                        </p>
                        {inq.adminNotes && (
                          <div className="mt-1 text-[10px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 line-clamp-1 inline-block">
                            Note: {inq.adminNotes}
                          </div>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap text-[11px]">
                        <div className="flex items-center gap-1 text-slate-700 font-semibold">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>{dateStr}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusInfo.badgeClass}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
                            <span>{statusInfo.label}</span>
                          </span>

                          {/* Quick Status Dropdown */}
                          <select
                            value={inq.status}
                            disabled={updatingStatusId === inq._id}
                            onChange={(e) => handleQuickStatusChange(inq._id, e.target.value)}
                            className="bg-slate-50 border border-slate-200 text-slate-700 text-[10px] font-semibold rounded-lg px-1.5 py-1 focus:ring-1 focus:ring-blue-500"
                            title="Quick Change Status"
                          >
                            <option value="new">New</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenDetails(inq)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-[11px] transition-all cursor-pointer"
                          title="View Full Message & Respond"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          disabled={deletingId === inq._id}
                          onClick={() => handleDeleteInquiry(inq._id, inq.name)}
                          className="inline-flex items-center p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                          title="Delete Inquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <Modal
          isOpen={Boolean(selectedInquiry)}
          onClose={handleCloseModal}
          title={`Inquiry from ${selectedInquiry.name}`}
          size="lg"
        >
          <div className="space-y-5 text-xs text-slate-700">
            {/* Customer Summary Card */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Customer Name
                </span>
                <span className="text-sm font-bold text-slate-900 block mt-0.5">
                  {selectedInquiry.name}
                </span>
              </div>

              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Email Address
                </span>
                <a
                  href={`mailto:${selectedInquiry.email}`}
                  className="text-xs text-blue-600 font-semibold hover:underline block mt-0.5"
                >
                  {selectedInquiry.email}
                </a>
              </div>

              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Phone Number
                </span>
                <span className="text-xs text-slate-800 font-medium block mt-0.5">
                  {selectedInquiry.phone ? selectedInquiry.phone : 'Not provided'}
                </span>
              </div>

              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Received At
                </span>
                <span className="text-xs text-slate-800 font-medium block mt-0.5">
                  {selectedInquiry.createdAt
                    ? new Date(selectedInquiry.createdAt).toLocaleString('en-IN')
                    : '—'}
                </span>
              </div>
            </div>

            {/* Direct Communication Quick Response Triggers */}
            <div className="flex flex-wrap items-center gap-2 p-3 bg-blue-50/60 rounded-2xl border border-blue-100">
              <span className="text-xs font-bold text-blue-900 mr-1">Quick Reply:</span>
              <a
                href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                  `Re: ${selectedInquiry.subject || 'Your Inquiry'}`
                )}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-blue-700 hover:bg-blue-600 hover:text-white font-bold text-xs transition-all shadow-2xs"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send Email</span>
              </a>

              {selectedInquiry.phone && (
                <>
                  <a
                    href={`https://wa.me/${selectedInquiry.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                      `Hello ${selectedInquiry.name}, thank you for contacting us regarding "${selectedInquiry.subject}".`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-bold text-xs transition-all shadow-2xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={`tel:${selectedInquiry.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold text-xs transition-all shadow-2xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Phone</span>
                  </a>
                </>
              )}
            </div>

            {/* Inquiry Subject & Message Content */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Inquiry Topic
              </label>
              <div className="p-2.5 rounded-xl bg-slate-100 font-bold text-slate-800 text-xs">
                {selectedInquiry.subject || 'General Inquiry'}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Message Content
              </label>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-800 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                {selectedInquiry.message}
              </div>
            </div>

            {/* Admin Management: Status & Internal Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Update Inquiry Status
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500"
                >
                  <option value="new">New Inquiry</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600">
                  Internal Admin Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Call attempted, Quotation sent"
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => handleDeleteInquiry(selectedInquiry._id, selectedInquiry.name)}
                className="text-rose-600 hover:text-rose-700 font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Inquiry</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={handleSaveModalChanges}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  {savingNotes ? (
                    <ButtonSpinner size="sm" text="Saving..." />
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
