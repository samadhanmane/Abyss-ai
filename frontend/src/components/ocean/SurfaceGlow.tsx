export function SurfaceGlow() {
  return (
    <div
      style={{
        position: 'absolute',
        top: '-10%',
        left: '-8%',
        width: '116%',
        height: '55%',
        zIndex: 2,
        background: `radial-gradient(
          ellipse at 50% 8%,
          rgba(0, 212, 255, 0.24) 0%,
          rgba(0, 180, 216, 0.16) 28%,
          rgba(10, 37, 53, 0.10) 55%,
          transparent 80%
        )`,
        filter: 'blur(16px)',
        pointerEvents: 'none',
      }}
    />
  );
}
