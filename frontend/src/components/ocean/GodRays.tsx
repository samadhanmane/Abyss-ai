/* God rays — pure CSS animations, no framer-motion, reduced blur */
const RAYS = [
  { left: '2%', angle: -16, width: 74, opacity: 0.18, delay: '0s', height: 68 },
  { left: '14%', angle: -8, width: 56, opacity: 0.22, delay: '0.8s', height: 74 },
  { left: '28%', angle: -1, width: 50, opacity: 0.25, delay: '0.3s', height: 78 },
  { left: '42%', angle: 5, width: 48, opacity: 0.20, delay: '1.4s', height: 80 },
  { left: '58%', angle: 10, width: 44, opacity: 0.16, delay: '0.6s', height: 82 },
  { left: '72%', angle: 16, width: 40, opacity: 0.14, delay: '1.0s', height: 84 },
  { left: '84%', angle: 22, width: 36, opacity: 0.10, delay: '1.8s', height: 80 },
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
            background: `linear-gradient(180deg, rgba(0,212,255,${ray.opacity}) 0%, rgba(0,180,216,${ray.opacity * 0.7}) 35%, transparent 100%)`,
            filter: 'blur(10px)',
            mixBlendMode: 'screen',
            borderRadius: '0 0 50% 50%',
            animationDelay: ray.delay,
          }}
        />
      ))}
    </div>
  );
}
