/* Floating particles — reduced to 14, pure CSS animation, no blur */
import { useMemo } from 'react';

function seeded(seed: number) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Particles() {
  const particles = useMemo(() => {
    const rand = seeded(1337);
    return Array.from({ length: 14 }, () => ({
      x: rand() * 100,
      size: 2 + rand() * 2.5,
      opacity: 0.3 + rand() * 0.35,
      duration: 12 + rand() * 14,
      delay: rand() * 16,
      drift: -20 + rand() * 40,
    }));
  }, []);

  return (
    <div className="absolute inset-0 z-[4]" style={{ contain: 'paint' }}>
      {particles.map((p, i) => (
        <div
          key={i}
          className="css-particle"
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: 999,
            background: 'rgba(0,212,255,0.55)',
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            ['--drift' as string]: `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
