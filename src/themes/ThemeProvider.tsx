'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { ThemeName, SynthParams } from '@/types';

// ── Shared Component Props ──

export interface PadProps {
  index: number;
}

export interface KnobProps {
  param: keyof SynthParams;
  label: string;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface DisplayProps {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface TransportProps {}

export interface LayoutProps {
  children: ReactNode;
}

// ── Theme Component Registry ──

export interface ThemeComponents {
  Pad: React.ComponentType<PadProps>;
  Knob: React.ComponentType<KnobProps>;
  Display: React.ComponentType<DisplayProps>;
  Transport: React.ComponentType<TransportProps>;
  Layout: React.ComponentType<LayoutProps>;
}

// ── Context ──

interface ThemeContextType {
  name: ThemeName;
  components: ThemeComponents;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

// ── Provider ──

interface ThemeProviderProps {
  theme: ThemeName;
  components: ThemeComponents;
  children: ReactNode;
}

export function ThemeProvider({ theme, components, children }: ThemeProviderProps) {
  return (
    <ThemeContext.Provider value={{ name: theme, components }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ── Hook ──

export function useTheme(): ThemeComponents & { themeName: ThemeName } {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return { ...ctx.components, themeName: ctx.name };
}

export function useThemeName(): ThemeName {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useThemeName must be used within ThemeProvider');
  return ctx.name;
}
