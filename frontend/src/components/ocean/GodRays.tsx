import { motion } from 'framer-motion';

const RAY_CONFIGS = [
  { left: '2%', angle: -16, width: 74, opacity: 0.18, blur: 16, delay: 0, height: 68 },
  { left: '10%', angle: -11, width: 62, opacity: 0.24, blur: 14, delay: 0.6, height: 72 },
  { left: '18%', angle: -6, width: 50, opacity: 0.2, blur: 15, delay: 1.2, height: 75 },
  { left: '27%', angle: -2, width: 58, opacity: 0.27, blur: 13, delay: 0.3, height: 78 },
  { left: '36%', angle: 3, width: 44, opacity: 0.17, blur: 17, delay: 1.8, height: 80 },
  { left: '46%', angle: 7, width: 54, opacity: 0.23, blur: 15, delay: 0.9, height: 82 },
  { left: '56%', angle: 11, width: 40, opacity: 0.14, blur: 18, delay: 2.4, height: 84 },
  { left: '66%', angle: 15, width: 48, opacity: 0.19, blur: 16, delay: 1.5, height: 86 },
  { left: '76%', angle: 20, width: 34, opacity: 0.12, blur: 20, delay: 0.7, height: 84 },
  { left: '86%', angle: 24, width: 40, opacity: 0.1, blur: 22, delay: 2.0, height: 80 },
] as const;

const rayVariants = {
  animate: (delay: number) => ({
    opacity: [1, 0.55, 0.85, 0.45, 1],
    scaleY: [1, 0.94, 1.02, 0.96, 1],
    transition: {
      duration: 8.2,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
      times: [0, 0.25, 0.5, 0.75, 1],
    },
  }),
};

export function GodRays() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 3,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {RAY_CONFIGS.map((ray, i) => (
        <motion.div
          // eslint-disable-next-line react/no-array-index-key
          key={i}
          custom={ray.delay}
          variants={rayVariants}
          animate="animate"
          style={{
            position: 'absolute',
            top: '-14%',
            left: ray.left,
            width: `${ray.width}px`,
            height: `${ray.height}%`,
            transformOrigin: 'top left',
            transform: `rotate(${ray.angle}deg)`,
            background: `linear-gradient(
              180deg,
              rgba(0, 212, 255, ${ray.opacity}) 0%,
              rgba(0, 180, 216, ${ray.opacity * 0.8}) 30%,
              rgba(10, 37, 53, ${ray.opacity * 0.5}) 60%,
              transparent 100%
            )`,
            filter: `blur(${ray.blur}px)`,
            mixBlendMode: 'screen',
            borderRadius: '0 0 50% 50%',
          }}
        />
      ))}

      {[-10, -2, 7, 16, 24].map((angle, i) => (
        <div
          // eslint-disable-next-line react/no-array-index-key
          key={`shadow-${i}`}
          style={{
            position: 'absolute',
            top: '-8%',
            left: `${16 + i * 16}%`,
            width: '28px',
            height: '62%',
            transformOrigin: 'top left',
            transform: `rotate(${angle}deg)`,
            background: `linear-gradient(
              180deg,
              rgba(0,0,0,0.25) 0%,
              rgba(0,0,0,0.12) 50%,
              transparent 100%
            )`,
            filter: 'blur(8px)',
            mixBlendMode: 'multiply',
          }}
        />
      ))}
    </div>
  );
}

