'use client';

import type { LayoutProps } from '@/themes/ThemeProvider';

export function MinimalLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-black text-zinc-300 p-6">
      <div className="max-w-xl mx-auto">
        <header className="flex items-center justify-between mb-6 pb-3 border-b border-zinc-800">
          <h1 className="text-base font-mono font-bold text-zinc-400">J-6 Chord Player</h1>
          <span className="text-xs text-zinc-600 font-mono">minimal</span>
        </header>
        {children}
      </div>
    </div>
  );
}
