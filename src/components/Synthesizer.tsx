'use client';

import { useTheme } from '@/themes/ThemeProvider';
import { GenreSelector } from '@/components/shared/GenreSelector';
import { PresetSelector } from '@/components/shared/PresetSelector';
import { StyleSelector } from '@/components/shared/StyleSelector';
import { ProgressionBuilder } from '@/components/shared/ProgressionBuilder';
import { StepGrid } from '@/components/shared/StepGrid';
import { ProgressionProvider } from '@/context/ProgressionContext';
import { SequencerProvider } from '@/context/SequencerContext';
import { useSequencerContext } from '@/context/SequencerContext';
import { SeqRecordContext } from '@/hooks/usePad';

function SynthesizerInner() {
  const { Pad, Knob, Display, Transport, Layout } = useTheme();
  const { recording, recordChord } = useSequencerContext();

  return (
    <SeqRecordContext.Provider value={recording ? recordChord : null}>
      <Layout>
        {/* Display section */}
        <div className="mb-5">
          <Display />
        </div>

        {/* Selectors row */}
        <div className="flex flex-wrap gap-3 mb-5">
          <GenreSelector />
          <PresetSelector />
          <StyleSelector />
        </div>

        {/* Pad grid - 4x3 layout */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {Array.from({ length: 12 }, (_, i) => (
            <Pad key={i} index={i} />
          ))}
        </div>

        {/* Step Sequencer */}
        <div className="mb-4">
          <StepGrid />
        </div>

        {/* Progression Builder */}
        <div className="mb-4">
          <ProgressionBuilder />
        </div>

        {/* Controls section */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
          <div className="flex flex-wrap gap-4">
            <Knob param="filterCutoff" label="CUTOFF" />
            <Knob param="filterResonance" label="RESO" />
            <Knob param="envAttack" label="ATTACK" />
            <Knob param="envRelease" label="RELEASE" />
          </div>
          <div className="flex flex-wrap gap-4">
            <Knob param="delayMix" label="DELAY" />
            <Knob param="reverbMix" label="REVERB" />
          </div>
        </div>

        {/* Transport */}
        <div className="pt-3 border-t border-zinc-800">
          <Transport />
        </div>
      </Layout>
    </SeqRecordContext.Provider>
  );
}

export function Synthesizer() {
  return (
    <ProgressionProvider>
      <SequencerProvider>
        <SynthesizerInner />
      </SequencerProvider>
    </ProgressionProvider>
  );
}
