const HAZE_PATCHES: Array<{
  left: string;
  top: string;
  width: string;
  height: string;
  opacity: number;
  duration: string;
  delay: string;
  rotate: string;
  color: string;
}> = [
  { left: '-8%', top: '-4%', width: '42%', height: '54%', opacity: 0.34, duration: '8.6s', delay: '0s', rotate: '-8deg', color: 'rgba(72,202,228,0.18)' },
  { left: '12%', top: '-6%', width: '36%', height: '56%', opacity: 0.3, duration: '10.2s', delay: '1.4s', rotate: '5deg', color: 'rgba(0,212,255,0.14)' },
  { left: '34%', top: '-5%', width: '40%', height: '58%', opacity: 0.33, duration: '9.1s', delay: '2.6s', rotate: '-3deg', color: 'rgba(0,180,216,0.16)' },
  { left: '58%', top: '-7%', width: '38%', height: '60%', opacity: 0.28, duration: '11.4s', delay: '0.8s', rotate: '6deg', color: 'rgba(72,202,228,0.14)' },
  { left: '78%', top: '-3%', width: '34%', height: '52%', opacity: 0.26, duration: '9.8s', delay: '3.1s', rotate: '-7deg', color: 'rgba(0,212,255,0.12)' },
];

export default function LightRays() {
  return (
    <div className="absolute top-0 left-0 right-0 h-[78%] z-[2]">
      {HAZE_PATCHES.map((p, i) => (
        <div
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          style={{
            position: 'absolute',
            left: p.left,
            top: p.top,
            width: p.width,
            height: p.height,
            background: `radial-gradient(ellipse 62% 78% at 50% 0%, ${p.color} 0%, rgba(0,180,216,0.08) 42%, transparent 100%)`,
            opacity: p.opacity,
            borderRadius: '46% 54% 58% 42% / 50% 45% 55% 50%',
            filter: 'blur(18px)',
            transform: `rotate(${p.rotate})`,
            animation: `ray-shimmer ${p.duration} ease-in-out ${p.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}

