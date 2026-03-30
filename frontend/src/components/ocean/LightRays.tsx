/* Light haze — reduced from 5 to 3 patches, lower blur */
const HAZE = [
  { left: '-5%', top: '-4%', width: '45%', height: '55%', opacity: 0.30, duration: '9s', delay: '0s', rotate: '-6deg', color: 'rgba(72,202,228,0.16)' },
  { left: '25%', top: '-5%', width: '40%', height: '58%', opacity: 0.28, duration: '10.5s', delay: '2s', rotate: '4deg', color: 'rgba(0,212,255,0.13)' },
  { left: '60%', top: '-6%', width: '38%', height: '56%', opacity: 0.24, duration: '11s', delay: '1s', rotate: '-4deg', color: 'rgba(0,180,216,0.12)' },
] as const;

export default function LightRays() {
  return (
    <div className="absolute top-0 left-0 right-0 h-[78%] z-[2]" style={{ contain: 'paint' }}>
      {HAZE.map((p, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: p.width,
            height: p.height,
            background: `radial-gradient(ellipse 62% 78% at 50% 0%, ${p.color} 0%, rgba(0,180,216,0.06) 45%, transparent 100%)`,
            opacity: p.opacity,
            borderRadius: '46% 54% 58% 42% / 50% 45% 55% 50%',
            filter: 'blur(12px)',
            transform: `rotate(${p.rotate})`,
            animation: `ray-shimmer ${p.duration} ease-in-out ${p.delay} infinite`,
            willChange: 'opacity',
          }}
        />
      ))}
    </div>
  );
}
