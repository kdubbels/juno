'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useSequencer } from '@/hooks/useSequencer';

type SequencerContextType = ReturnType<typeof useSequencer>;

const SequencerContext = createContext<SequencerContextType | null>(null);

export function SequencerProvider({ children }: { children: ReactNode }) {
  const sequencer = useSequencer();
  return (
    <SequencerContext.Provider value={sequencer}>
      {children}
    </SequencerContext.Provider>
  );
}

export function useSequencerContext(): SequencerContextType {
  const ctx = useContext(SequencerContext);
  if (!ctx) throw new Error('useSequencerContext must be used within SequencerProvider');
  return ctx;
}
