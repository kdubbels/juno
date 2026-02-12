'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useProgressionBuilder } from '@/hooks/useProgressionBuilder';

type ProgressionContextType = ReturnType<typeof useProgressionBuilder>;

const ProgressionContext = createContext<ProgressionContextType | null>(null);

export function ProgressionProvider({ children }: { children: ReactNode }) {
  const builder = useProgressionBuilder();
  return (
    <ProgressionContext.Provider value={builder}>
      {children}
    </ProgressionContext.Provider>
  );
}

export function useProgression(): ProgressionContextType {
  const ctx = useContext(ProgressionContext);
  if (!ctx) throw new Error('useProgression must be used within ProgressionProvider');
  return ctx;
}
