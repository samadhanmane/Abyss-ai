/* God rays — pure CSS animations, same look, no JS animation overhead */
const RAYS = [
  { left: '2%', angle: -16, width: 74, opacity: 0.18, blur: 14, delay: '0s', height: 68 },
  { left: '10%', angle: -11, width: 62, opacity: 0.24, blur: 12, delay: '0.6s', height: 72 },
  { left: '18%', angle: -6, width: 50, opacity: 0.20, blur: 13, delay: '1.2s', height: 75 },
  { left: '27%', angle: -2, width: 58, opacity: 0.27, blur: 11, delay: '0.3s', height: 78 },
  { left: '36%', angle: 3, width: 44, opacity: 0.17, blur: 14, delay: '1.8s', height: 80 },
  { left: '46%', angle: 7, width: 54, opacity: 0.23, blur: 13, delay: '0.9s', height: 82 },
  { left: '56%', angle: 11, width: 40, opacity: 0.14, blur: 15, delay: '2.4s', height: 84 },
  { left: '66%', angle: 15, width: 48, opacity: 0.19, blur: 14, delay: '1.5s', height: 86 },
  { left: '76%', angle: 20, width: 34, opacity: 0.12, blur: 16, delay: '0.7s', height: 84 },
  { left: '86%', angle: 24, width: 40, opacity: 0.10, blur: 18, delay: '2.0s', height: 80 },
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
              rgba(0, 180, 216, ${ray.opacity * 0.8}) 30%,
              rgba(10, 37, 53, ${ray.opacity * 0.5}) 60%,
              transparent 100%
            )`,
            filter: `blur(${ray.blur}px)`,
            mixBlendMode: 'screen',
            borderRadius: '0 0 50% 50%',
            animationDelay: ray.delay,
          }}
        />
      ))}
    </div>
  );
}
