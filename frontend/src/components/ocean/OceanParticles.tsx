import { useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';

interface CanvasParticle {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speedX: number;
  speedY: number;
  drift: number;
  driftSpeed: number;
  phase: number;
}

export function OceanParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const particlesRef = useRef<CanvasParticle[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const initParticles = () => {
      const W = canvas.width;
      const H = canvas.height;
      particlesRef.current = Array.from({ length: 900 }, () => {
        const x = Math.random() * W;
        const y = Math.random() * H;
        const isLitZone = x < W * 0.55 && y < H * 0.75;
        const baseOpacity = isLitZone ? 0.15 + Math.random() * 0.65 : 0.02 + Math.random() * 0.15;

        return {
          x,
          y,
          size: Math.random() < 0.08 ? 2.5 + Math.random() * 1.5 : 0.5 + Math.random(),
          opacity: baseOpacity,
          speedX: (Math.random() - 0.5) * 0.08,
          speedY: -0.05 - Math.random() * 0.15,
          drift: (Math.random() - 0.5) * 0.3,
          driftSpeed: 0.002 + Math.random() * 0.004,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    let time = 0;
    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      time += 0.016;

      particlesRef.current.forEach((p) => {
        p.x += p.speedX + Math.sin(time * p.driftSpeed + p.phase) * p.drift;
        p.y += p.speedY;

        if (p.y < -5) {
          p.y = H + 5;
          p.x = Math.random() * W;
        }
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;

        const litFactor = Math.max(0, 1 - (p.x / W) * 1.6);
        const displayOpacity = p.opacity * (0.3 + litFactor * 0.7);

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${displayOpacity})`;
        ctx.fill();
      });

      animFrameRef.current = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    animFrameRef.current = window.requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const heroParticles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() < 0.65 ? Math.random() * 55 : 55 + Math.random() * 45,
        startY: 85 + Math.random() * 20,
        size: 1.5 + Math.random() * 3,
        opacity: Math.random() < 0.65 ? 0.4 + Math.random() * 0.5 : 0.05 + Math.random() * 0.15,
        duration: 14 + Math.random() * 20,
        delay: Math.random() * 20,
        xDrift: (Math.random() - 0.5) * 6,
      })),
    [],
  );

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 4,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {heroParticles.map((p) => (
          <motion.div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: p.size > 3 ? `0 0 ${p.size * 2}px rgba(255,255,255,0.8)` : 'none',
            }}
            initial={{ y: `${p.startY}vh`, x: 0, opacity: 0 }}
            animate={{
              y: [`${p.startY}vh`, `${p.startY - 30}vh`, `${p.startY - 70}vh`, `${p.startY - 105}vh`],
              x: [0, p.xDrift * 3, -p.xDrift, p.xDrift * 5],
              opacity: [0, p.opacity, p.opacity * 0.7, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
              times: [0, 0.15, 0.7, 1],
            }}
          />
        ))}
      </div>
    </>
  );
}

