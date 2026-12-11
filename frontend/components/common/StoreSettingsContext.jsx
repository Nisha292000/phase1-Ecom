'use client';

import React, { createContext, useContext } from 'react';

const StoreSettingsContext = createContext(null);

export function StoreSettingsProvider({ settings, children }) {
  return (
    <StoreSettingsContext.Provider value={settings}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  return useContext(StoreSettingsContext);
}
