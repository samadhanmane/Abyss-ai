import { useEffect, useMemo, useRef } from 'react';

export function OceanParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);
  const particlesRef = useRef<Float32Array | null>(null);

  // Fields per particle: x, y, size, opacity, speedX, speedY, driftAmp, driftSpeed, phase
  const FIELDS = 9;
  const COUNT = 250;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const init = () => {
      const W = canvas.width;
      const H = canvas.height;
      const data = new Float32Array(COUNT * FIELDS);
      for (let i = 0; i < COUNT; i++) {
        const off = i * FIELDS;
        const x = Math.random() * W;
        const y = Math.random() * H;
        const isLit = x < W * 0.55 && y < H * 0.75;
        data[off] = x;
        data[off + 1] = y;
        data[off + 2] = Math.random() < 0.08 ? 2.5 + Math.random() * 1.5 : 0.6 + Math.random() * 1.2;
        data[off + 3] = isLit ? 0.15 + Math.random() * 0.55 : 0.03 + Math.random() * 0.12;
        data[off + 4] = (Math.random() - 0.5) * 0.08;
        data[off + 5] = -0.05 - Math.random() * 0.15;
        data[off + 6] = (Math.random() - 0.5) * 0.3;
        data[off + 7] = 0.002 + Math.random() * 0.004;
        data[off + 8] = Math.random() * Math.PI * 2;
      }
      particlesRef.current = data;
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      init();
    };

    let time = 0;
    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      const data = particlesRef.current;
      if (!data) { animFrameRef.current = requestAnimationFrame(draw); return; }

      ctx.clearRect(0, 0, W, H);
      time += 0.016;
      const invW = 1.6 / W;

      for (let i = 0; i < COUNT; i++) {
        const off = i * FIELDS;
        let x = data[off];
        let y = data[off + 1];

        x += data[off + 4] + Math.sin(time * data[off + 7] + data[off + 8]) * data[off + 6];
        y += data[off + 5];

        if (y < -5) { y = H + 5; x = Math.random() * W; }
        if (x < 0) x = W;
        if (x > W) x = 0;

        data[off] = x;
        data[off + 1] = y;

        const litFactor = Math.max(0, 1 - x * invW);
        const alpha = data[off + 3] * (0.3 + litFactor * 0.7);

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(x, y, data[off + 2], 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      animFrameRef.current = requestAnimationFrame(draw);
    };

    ctx.fillStyle = 'rgba(200,240,248,1)';
    resize();
    window.addEventListener('resize', resize);
    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Hero particles: pure CSS animations instead of framer-motion
  const heroStyles = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const x = Math.random() < 0.65 ? Math.random() * 55 : 55 + Math.random() * 45;
      const size = 1.5 + Math.random() * 2.5;
      const dur = 16 + Math.random() * 18;
      const delay = Math.random() * 16;
      const opacity = Math.random() < 0.65 ? 0.35 + Math.random() * 0.4 : 0.06 + Math.random() * 0.12;
      return { x, size, dur, delay, opacity, id: i };
    });
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }}
      />
      <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none', overflow: 'hidden' }}>
        {heroStyles.map((p) => (
          <div
            key={p.id}
            className="hero-particle"
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: '50%',
              background: '#fff',
              opacity: p.opacity,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}
