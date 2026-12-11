'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = 'info', message, title = '', duration = 3500 }) => {
      const id = Date.now().toString() + Math.random().toString(36).substring(2, 6);
      const newToast = { id, type, message, title, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration && duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
      return id;
    },
    [removeToast]
  );

  const toast = useCallback(
    (message, options = {}) => {
      return addToast({
        message,
        type: options.type || 'info',
        title: options.title || '',
        duration: options.duration !== undefined ? options.duration : 3500,
      });
    },
    [addToast]
  );

  toast.success = useCallback(
    (message, title = '') => addToast({ type: 'success', message, title }),
    [addToast]
  );
  toast.error = useCallback(
    (message, title = '') => addToast({ type: 'error', message, title, duration: 4500 }),
    [addToast]
  );
  toast.warning = useCallback(
    (message, title = '') => addToast({ type: 'warning', message, title }),
    [addToast]
  );
  toast.info = useCallback(
    (message, title = '') => addToast({ type: 'info', message, title }),
    [addToast]
  );
  toast.dismiss = removeToast;
  toast.clearAll = () => setToasts([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__appToast = toast;
    }
  }, [toast]);

  return (
    <ToastContext.Provider value={{ toast, addToast, removeToast }}>
      {children}
      {/* Global Toast Container */}
      <div
        role="region"
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-4 right-4 z-[99999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }) {
  const [isClosing, setIsClosing] = useState(false);

  const handleDismiss = () => {
    setIsClosing(true);
    setTimeout(onDismiss, 200);
  };

  const config = {
    success: {
      border: 'border-emerald-200 dark:border-emerald-800',
      bg: 'bg-white/95 dark:bg-slate-900/95',
      text: 'text-emerald-800 dark:text-emerald-200',
      iconBg: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
      barBg: 'bg-emerald-500',
      Icon: CheckCircle2,
    },
    error: {
      border: 'border-rose-200 dark:border-rose-800',
      bg: 'bg-white/95 dark:bg-slate-900/95',
      text: 'text-rose-800 dark:text-rose-200',
      iconBg: 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400',
      barBg: 'bg-rose-500',
      Icon: XCircle,
    },
    warning: {
      border: 'border-amber-200 dark:border-amber-800',
      bg: 'bg-white/95 dark:bg-slate-900/95',
      text: 'text-amber-800 dark:text-amber-200',
      iconBg: 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400',
      barBg: 'bg-amber-500',
      Icon: AlertTriangle,
    },
    info: {
      border: 'border-blue-200 dark:border-blue-800',
      bg: 'bg-white/95 dark:bg-slate-900/95',
      text: 'text-blue-800 dark:text-blue-200',
      iconBg: 'bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400',
      barBg: 'bg-blue-500',
      Icon: Info,
    },
  }[toast.type] || {
    border: 'border-slate-200 dark:border-slate-800',
    bg: 'bg-white/95 dark:bg-slate-900/95',
    text: 'text-slate-800 dark:text-slate-200',
    iconBg: 'bg-slate-100 text-slate-600',
    barBg: 'bg-slate-500',
    Icon: Info,
  };

  const { Icon } = config;

  return (
    <div
      className={`pointer-events-auto relative overflow-hidden rounded-xl border shadow-lg backdrop-blur-md p-3.5 flex items-start gap-3 transition-all duration-200 transform ${
        config.border
      } ${config.bg} ${
        isClosing
          ? 'opacity-0 translate-y-2 scale-95'
          : 'opacity-100 translate-y-0 scale-100'
      }`}
    >
      <div className={`p-1.5 rounded-lg shrink-0 ${config.iconBg}`}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        {toast.title && (
          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
            {toast.title}
          </p>
        )}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed break-words">
          {toast.message}
        </p>
      </div>

      <button
        onClick={handleDismiss}
        aria-label="Close notification"
        className="shrink-0 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Progress Bar Animation */}
      {toast.duration > 0 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-100 dark:bg-slate-800">
          <div
            className={`h-full ${config.barBg} transition-all`}
            style={{
              animation: `shrinkWidth ${toast.duration}ms linear forwards`,
            }}
          />
        </div>
      )}
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export default ToastProvider;
