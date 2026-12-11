'use client';

import React from 'react';
import { ToastProvider } from './ToastContext';
import { StoreSettingsProvider } from './StoreSettingsContext';

/**
 * ClientProviders wraps all client-side context providers (Toast, StoreSettings, etc.)
 * keeping app/layout.js as an async Server Component.
 */
export default function ClientProviders({ settings = null, children }) {
  return (
    <StoreSettingsProvider settings={settings}>
      <ToastProvider>
        {children}
      </ToastProvider>
    </StoreSettingsProvider>
  );
}
