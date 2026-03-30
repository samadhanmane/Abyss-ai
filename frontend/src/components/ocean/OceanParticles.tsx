import { useEffect, useRef } from 'react';

export function OceanParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Flat arrays for performance — no per-frame object allocation
    const COUNT = 350;
    let xs: Float32Array, ys: Float32Array, sizes: Float32Array;
    let opacities: Float32Array, speedXs: Float32Array, speedYs: Float32Array;
    let drifts: Float32Array, driftSpeeds: Float32Array, phases: Float32Array;

    const init = () => {
      const W = canvas.width;
      const H = canvas.height;
      xs = new Float32Array(COUNT);
      ys = new Float32Array(COUNT);
      sizes = new Float32Array(COUNT);
      opacities = new Float32Array(COUNT);
      speedXs = new Float32Array(COUNT);
      speedYs = new Float32Array(COUNT);
      drifts = new Float32Array(COUNT);
      driftSpeeds = new Float32Array(COUNT);
      phases = new Float32Array(COUNT);

      for (let i = 0; i < COUNT; i++) {
        xs[i] = Math.random() * W;              // uniform across full width
        ys[i] = Math.random() * H;
        sizes[i] = Math.random() < 0.08 ? 2.2 + Math.random() * 1.5 : 0.6 + Math.random() * 1.0;
        opacities[i] = 0.2 + Math.random() * 0.5; // all white, just varying opacity
        speedXs[i] = (Math.random() - 0.5) * 0.08;
        speedYs[i] = -0.05 - Math.random() * 0.15;
        drifts[i] = (Math.random() - 0.5) * 0.25;
        driftSpeeds[i] = 0.002 + Math.random() * 0.004;
        phases[i] = Math.random() * Math.PI * 2;
      }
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
      ctx.clearRect(0, 0, W, H);
      time += 0.016;

      for (let i = 0; i < COUNT; i++) {
        xs[i] += speedXs[i] + Math.sin(time * driftSpeeds[i] + phases[i]) * drifts[i];
        ys[i] += speedYs[i];

        if (ys[i] < -5) { ys[i] = H + 5; xs[i] = Math.random() * W; }
        if (xs[i] < 0) xs[i] = W;
        if (xs[i] > W) xs[i] = 0;

        // Gentle fade: brighter near top, slightly dimmer at bottom — no left bias
        const vertFade = 1 - (ys[i] / H) * 0.3;
        ctx.globalAlpha = opacities[i] * vertFade;
        ctx.beginPath();
        ctx.arc(xs[i], ys[i], sizes[i], 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animFrameRef.current = requestAnimationFrame(draw);
    };

    ctx.fillStyle = '#FFFFFF';
    resize();
    window.addEventListener('resize', resize);
    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }}
    />
  );
}
