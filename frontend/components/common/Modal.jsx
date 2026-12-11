'use client';

import React, { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = 'md',
  closeOnBackdrop = true,
  showCloseButton = true,
  hideHeader = false,
  className = '',
  bodyClassName = 'p-4 sm:p-6',
}) {
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose?.();
      }
    },
    [isOpen, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-5xl',
  }[size] || 'max-w-md';

  const hasStandardHeader = !hideHeader && (Boolean(title) || Boolean(subtitle));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
      className="fixed inset-0 z-[99990] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop with frosted blur */}
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
        onClick={closeOnBackdrop ? onClose : undefined}
      />

      {/* Modal Card */}
      <div
        className={`relative w-full ${sizeClasses} bg-white dark:bg-slate-900 rounded-3xl shadow-2xl shadow-slate-950/25 border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] z-10 transition-all transform animate-in fade-in zoom-in-95 duration-200 ${className}`}
      >
        {/* Floating Close Button for custom header / borderless modals */}
        {!hasStandardHeader && showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-3.5 top-3.5 z-30 w-8 h-8 rounded-full bg-slate-900/10 hover:bg-slate-900/20 text-slate-700 hover:text-slate-900 dark:bg-white/10 dark:hover:bg-white/20 dark:text-white flex items-center justify-center transition-all cursor-pointer backdrop-blur-md active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Standard Header */}
        {hasStandardHeader && (
          <div className="flex items-start justify-between p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div>
              {title && (
                <h3
                  id="modal-title"
                  className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight"
                >
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>

            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer ml-auto"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Content Body */}
        <div className={`overflow-y-auto flex-1 ${bodyClassName}`}>{children}</div>

        {/* Footer */}
        {footer && (
          <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 shrink-0 flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
