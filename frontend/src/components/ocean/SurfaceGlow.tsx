export function SurfaceGlow() {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: '-12%',
          left: '-10%',
          width: '120%',
          height: '58%',
          zIndex: 2,
          background: `radial-gradient(
            ellipse at 50% 10%,
            rgba(0, 212, 255, 0.26) 0%,
            rgba(0, 180, 216, 0.2) 28%,
            rgba(10, 37, 53, 0.14) 58%,
            transparent 82%
          )`,
          filter: 'blur(22px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: '-6%',
          left: '-6%',
          width: '112%',
          height: '45%',
          zIndex: 2,
          background: `radial-gradient(
            ellipse at 50% 0%,
            rgba(0, 212, 255, 0.18) 0%,
            rgba(0, 180, 216, 0.08) 44%,
            transparent 72%
          )`,
          filter: 'blur(26px)',
          pointerEvents: 'none',
        }}
      />
    </>
  );
}

