import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import OceanBackground from '@/components/ocean/OceanBackground';

interface Props {
  onComplete: () => void;
}

export default function SplashScreen({ onComplete }: Props) {
  const [phase, setPhase] = useState<'enter' | 'hold' | 'exit'>('enter');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('hold'), 600);
    const t2 = setTimeout(() => setPhase('exit'), 2000);
    const t3 = setTimeout(onComplete, 2600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== 'exit' ? null : null}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'exit' ? 0 : 1 }}
        transition={{ duration: 0.6 }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
        style={{ background: 'var(--abyss)' }}
      >
        <OceanBackground />
        {/* Ambient glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.4, scale: 1 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="absolute rounded-full"
            style={{
              width: 500, height: 500,
              top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              background: 'radial-gradient(circle, rgba(0,180,216,0.10) 0%, transparent 70%)',
              filter: 'blur(60px)',
            }}
          />
        </div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20, letterSpacing: '0.3em' }}
          animate={{
            opacity: phase === 'enter' ? 1 : 1,
            y: 0,
            letterSpacing: phase === 'hold' ? '0.18em' : '0.3em',
          }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10"
        >
          <h1
            className="font-display font-bold text-[48px] md:text-[64px] tracking-[0.18em] uppercase"
            style={{ color: 'var(--text-bright)', fontWeight: 300, letterSpacing: '0.12em' }}
          >
            ABYSS
          </h1>

          {/* Underline glow */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="h-[1px] mt-3 mx-auto origin-center overflow-hidden"
            style={{ maxWidth: 180 }}
          >
            <div
              className="h-full w-full"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.55), transparent)',
              }}
            />
          </motion.div>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'hold' ? 0.5 : 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          className="relative z-10 mt-5 text-[12px] uppercase tracking-[0.25em] font-medium"
          style={{ color: 'var(--text-muted)' }}
        >
          AI Due Diligence
        </motion.p>

        {/* Loading dots */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'hold' ? 1 : 0 }}
          transition={{ delay: 0.8, duration: 0.3 }}
          className="relative z-10 flex items-center gap-[6px] mt-8"
        >
          <span className="w-[5px] h-[5px] rounded-full dot-1" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-2" style={{ background: 'var(--glow)' }} />
          <span className="w-[5px] h-[5px] rounded-full dot-3" style={{ background: 'var(--glow)' }} />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
