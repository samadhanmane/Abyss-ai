import { useState, useEffect } from 'react';
import OceanBackground from '@/components/ocean/OceanBackground';

interface Props {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: Props) {
  const [phase, setPhase] = useState<'enter' | 'hold' | 'exit' | 'done'>('enter');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 600);
    const t2 = setTimeout(() => setPhase('exit'), 2000);
    const t3 = setTimeout(() => { setPhase('done'); onComplete(); }, 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  // Completely unmount after done — no ghost overlay
  if (phase === 'done') return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: 'var(--abyss)',
        opacity: phase === 'exit' ? 0 : 1,
        transition: 'opacity 0.6s ease',
        pointerEvents: phase === 'exit' ? 'none' : 'auto',
      }}
    >
      <OceanBackground />

      {/* Ambient glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute rounded-full"
          style={{
            width: 500, height: 500,
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle, rgba(0,180,216,0.10) 0%, transparent 70%)',
            filter: 'blur(40px)',
            opacity: phase === 'enter' ? 0 : 0.4,
            transition: 'opacity 1.5s ease',
          }}
        />
      </div>

      {/* Title */}
      <div className="relative z-10">
        <h1
          className="font-display font-bold text-[48px] md:text-[64px] uppercase"
          style={{
            color: 'var(--text-bright)',
            fontWeight: 300,
            letterSpacing: phase === 'hold' ? '0.18em' : '0.3em',
            transition: 'letter-spacing 0.8s ease, opacity 0.8s ease',
            opacity: phase === 'enter' ? 0 : 1,
          }}
        >
          ABYSS
        </h1>

        {/* Underline */}
        <div className="h-[1px] mt-3 mx-auto overflow-hidden" style={{ maxWidth: 180 }}>
          <div
            className="h-full w-full"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.55), transparent)',
              transform: phase === 'enter' ? 'scaleX(0)' : 'scaleX(1)',
              transition: 'transform 0.8s ease 0.4s',
            }}
          />
        </div>
      </div>

      {/* Tagline */}
      <p
        className="relative z-10 mt-5 text-[12px] uppercase tracking-[0.25em] font-medium"
        style={{
          color: 'var(--text-muted)',
          opacity: phase === 'hold' ? 0.5 : 0,
          transition: 'opacity 0.5s ease 0.6s',
        }}
      >
        AI Due Diligence
      </p>

      {/* Loading dots */}
      <div
        className="relative z-10 flex items-center gap-[6px] mt-8"
        style={{ opacity: phase === 'hold' ? 1 : 0, transition: 'opacity 0.3s ease 0.8s' }}
      >
        <span className="w-[5px] h-[5px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
        <span className="w-[5px] h-[5px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
        <span className="w-[5px] h-[5px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
      </div>
    </div>
  );
}
