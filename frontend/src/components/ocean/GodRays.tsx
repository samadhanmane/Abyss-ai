/* God rays — pure CSS animations, no framer-motion */
const RAYS = [
  { left: '2%', angle: -16, width: 80, opacity: 0.20, delay: '0s', height: 70 },
  { left: '12%', angle: -10, width: 65, opacity: 0.26, delay: '0.6s', height: 74 },
  { left: '22%', angle: -5, width: 55, opacity: 0.22, delay: '1.2s', height: 76 },
  { left: '32%', angle: -1, width: 60, opacity: 0.28, delay: '0.3s', height: 78 },
  { left: '44%', angle: 4, width: 50, opacity: 0.20, delay: '1.6s', height: 80 },
  { left: '56%', angle: 9, width: 55, opacity: 0.24, delay: '0.8s', height: 82 },
  { left: '68%', angle: 14, width: 45, opacity: 0.18, delay: '1.4s', height: 84 },
  { left: '80%', angle: 20, width: 42, opacity: 0.14, delay: '0.5s', height: 82 },
] as const;

export function GodRays() {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none', overflow: 'hidden' }}>
      {RAYS.map((ray, i) => (
        <div
          key={i}
          className="god-ray"
          style={{
            position: 'absolute',
            top: '-14%',
            left: ray.left,
            width: `${ray.width}px`,
            height: `${ray.height}%`,
            transformOrigin: 'top left',
            transform: `rotate(${ray.angle}deg)`,
            background: `linear-gradient(180deg,
              rgba(0, 212, 255, ${ray.opacity}) 0%,
              rgba(0, 180, 216, ${ray.opacity * 0.8}) 25%,
              rgba(10, 37, 53, ${ray.opacity * 0.5}) 55%,
              transparent 100%
            )`,
            filter: 'blur(14px)',
            mixBlendMode: 'screen',
            borderRadius: '0 0 50% 50%',
            animationDelay: ray.delay,
          }}
        />
      ))}
    </div>
  );
}
