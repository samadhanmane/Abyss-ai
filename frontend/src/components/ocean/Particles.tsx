import { useMemo } from 'react';
import { motion } from 'framer-motion';

type Particle = {
  x: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
  color: string;
};

function mulberry32(seed: number) {
  return function rand() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function Particles() {
  const particles = useMemo<Particle[]>(() => {
    const rand = mulberry32(1337);
    const colors = ['rgba(0,212,255,0.65)', 'rgba(72,202,228,0.45)', 'rgba(0,180,216,0.55)'];

    return Array.from({ length: 28 }).map((_, i) => ({
      x: rand() * 100,
      size: 2 + rand() * 3,
      opacity: 0.3 + rand() * 0.4,
      duration: 10 + rand() * 12,
      delay: rand() * 18,
      drift: -25 + rand() * 50,
      color: colors[i % 3],
    }));
  }, []);

  return (
    <div className="absolute inset-0 z-[4]">
      {particles.map((p, i) => (
        <motion.div
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: 999,
            background: p.color,
            opacity: p.opacity,
            filter: 'blur(0.9px)',
          }}
          animate={{ y: ['105vh', '-8vh'], x: [0, p.drift] }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
            times: [0, 1],
          }}
        />
      ))}
    </div>
  );
}

