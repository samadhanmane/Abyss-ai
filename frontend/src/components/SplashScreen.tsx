import { useState, useEffect } from 'react';

interface Props {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: Props) {
  const [phase, setPhase] = useState<'enter' | 'hold' | 'exit' | 'fadeout'>('enter');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 600);
    const t2 = setTimeout(() => setPhase('exit'), 2000);
    // Content fades, then black overlay fades out
    const t3 = setTimeout(() => setPhase('fadeout'), 2800);
    const t4 = setTimeout(onComplete, 3600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: '#000000',
        opacity: phase === 'fadeout' ? 0 : 1,
        transition: phase === 'fadeout' ? 'opacity 0.8s ease' : 'none',
        pointerEvents: phase === 'exit' || phase === 'fadeout' ? 'none' : 'auto',
      }}
    >
      {/* Content — fades to nothing during exit, leaving black */}
      <div style={{
        opacity: phase === 'exit' || phase === 'fadeout' ? 0 : phase === 'enter' ? 0 : 1,
        transform: phase === 'enter' ? 'translateY(30px)' : 'translateY(0)',
        transition: 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}>
        <h1
          className="font-display text-[48px] md:text-[64px] uppercase"
          style={{
            color: 'var(--text-bright)',
            fontWeight: 300,
            letterSpacing: phase === 'hold' ? '0.18em' : '0.3em',
            transition: 'letter-spacing 0.8s ease',
          }}
        >
          ABYSS
        </h1>

        <div className="h-[1px] mt-3 mx-auto overflow-hidden" style={{ maxWidth: 180 }}>
          <div className="h-full w-full" style={{
            background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.55), transparent)',
            transform: phase === 'enter' ? 'scaleX(0)' : 'scaleX(1)',
            transition: 'transform 0.8s ease 0.4s',
          }} />
        </div>

        <p className="mt-5 text-[12px] uppercase tracking-[0.25em] font-medium"
          style={{ color: 'var(--text-muted)', opacity: phase === 'hold' ? 0.5 : 0, transition: 'opacity 0.5s ease' }}>
          AI Due Diligence
        </p>

        <div className="flex items-center gap-[6px] mt-8"
          style={{ opacity: phase === 'hold' ? 1 : 0, transition: 'opacity 0.3s ease' }}>
          <span className="w-[5px] h-[5px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
        </div>
      </div>
    </div>
  );
}
