'use client';

import type { LayoutProps } from '@/themes/ThemeProvider';

export function ClassicLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <div className="
        w-full max-w-2xl
        bg-gradient-to-b from-zinc-800 to-zinc-900
        rounded-xl
        border border-zinc-700
        shadow-[0_8px_32px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.05)]
        p-6
      ">
        {/* Top panel strip */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="text-xs font-bold tracking-[0.3em] text-zinc-500 uppercase">
              AIRA Compact
            </div>
          </div>
          <div className="text-lg font-bold tracking-wider text-zinc-400">
            J-6
          </div>
        </div>

        {/* Metallic accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-zinc-600 to-transparent mb-5" />

        {children}
      </div>
    </div>
  );
}
