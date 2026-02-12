'use client';

import { AppProvider } from '@/context/AppContext';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { Synthesizer } from '@/components/Synthesizer';

import { MinimalPad } from '@/components/minimal/MinimalPad';
import { MinimalKnob } from '@/components/minimal/MinimalKnob';
import { MinimalDisplay } from '@/components/minimal/MinimalDisplay';
import { MinimalTransport } from '@/components/minimal/MinimalTransport';
import { MinimalLayout } from '@/components/minimal/MinimalLayout';

const minimalComponents = {
  Pad: MinimalPad,
  Knob: MinimalKnob,
  Display: MinimalDisplay,
  Transport: MinimalTransport,
  Layout: MinimalLayout,
};

export default function MinimalPage() {
  return (
    <AppProvider>
      <ThemeProvider theme="minimal" components={minimalComponents}>
        <Synthesizer />
      </ThemeProvider>
    </AppProvider>
  );
}
