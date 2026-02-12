'use client';

import { AppProvider } from '@/context/AppContext';
import { ThemeProvider } from '@/themes/ThemeProvider';
import { Synthesizer } from '@/components/Synthesizer';

import { ClassicPad } from '@/components/classic/ClassicPad';
import { ClassicKnob } from '@/components/classic/ClassicKnob';
import { ClassicDisplay } from '@/components/classic/ClassicDisplay';
import { ClassicTransport } from '@/components/classic/ClassicTransport';
import { ClassicLayout } from '@/components/classic/ClassicLayout';

const classicComponents = {
  Pad: ClassicPad,
  Knob: ClassicKnob,
  Display: ClassicDisplay,
  Transport: ClassicTransport,
  Layout: ClassicLayout,
};

export default function ClassicPage() {
  return (
    <AppProvider>
      <ThemeProvider theme="classic" components={classicComponents}>
        <Synthesizer />
      </ThemeProvider>
    </AppProvider>
  );
}
