/**
 * Programmatic reverb impulse response generator.
 * Creates a synthetic IR without needing external sample files.
 */
export function createReverbImpulse(
  ctx: AudioContext,
  duration: number = 2.0,
  decay: number = 2.0
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      // White noise with exponential decay
      const t = i / sampleRate;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t / duration, decay);
    }
  }

  return buffer;
}
