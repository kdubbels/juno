'use client';

import { AppProvider } from '@/context/AppContext';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { Synthesizer } from '@/components/Synthesizer';

import { ModernPad } from '@/components/modern/ModernPad';
import { ModernKnob } from '@/components/modern/ModernKnob';
import { ModernDisplay } from '@/components/modern/ModernDisplay';
import { ModernTransport } from '@/components/modern/ModernTransport';
import { ModernLayout } from '@/components/modern/ModernLayout';

const modernComponents = {
  Pad: ModernPad,
  Knob: ModernKnob,
  Display: ModernDisplay,
  Transport: ModernTransport,
  Layout: ModernLayout,
};

export default function ModernPage() {
  return (
    <AppProvider>
      <ThemeProvider theme="modern" components={modernComponents}>
        <Synthesizer />
      </ThemeProvider>
    </AppProvider>
  );
}
