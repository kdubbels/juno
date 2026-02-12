import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-8">
      <div className="max-w-lg w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">J-6 Chord Synth</h1>
          <p className="text-zinc-500">
            Web-based chord synthesizer inspired by the Roland AIRA Compact J-6.
            100 chord sets, JUNO-60-style synthesis, three visual themes.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/classic"
            className="block w-full p-5 rounded-xl bg-gradient-to-b from-zinc-800 to-zinc-900 border border-zinc-700 hover:border-zinc-500 transition-colors group"
          >
            <div className="font-bold text-lg text-zinc-200 group-hover:text-white">Classic</div>
            <div className="text-sm text-zinc-500">Skeuomorphic hardware look with rubber pads, rotary knobs, and LCD display</div>
          </Link>

          <Link
            href="/modern"
            className="block w-full p-5 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-sm transition-colors group"
          >
            <div className="font-bold text-lg bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Modern</div>
            <div className="text-sm text-zinc-500">Clean glass-morphism design with gradient accents and smooth animations</div>
          </Link>

          <Link
            href="/minimal"
            className="block w-full p-5 rounded-xl bg-black border border-zinc-800 hover:border-zinc-600 transition-colors group"
          >
            <div className="font-bold text-lg font-mono text-zinc-300 group-hover:text-white">Minimal</div>
            <div className="text-sm text-zinc-500">Functional, accessible interface focused on information density</div>
          </Link>
        </div>

        <div className="text-center text-xs text-zinc-700">
          100 chord sets &middot; 64 synth presets &middot; Web Audio API
        </div>
      </div>
    </div>
  );
}
