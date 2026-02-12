'use client';

import type { LayoutProps } from '@/themes/ThemeProvider';

export function ModernLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 flex items-center justify-center p-4">
      {/* Ambient background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[128px]" />
      </div>

      <div className="relative w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between px-1">
          <h1 className="text-xl font-semibold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">
            J-6 Chord Synth
          </h1>
          <span className="text-xs text-zinc-600">Modern</span>
        </div>

        {children}
      </div>
    </div>
  );
}
