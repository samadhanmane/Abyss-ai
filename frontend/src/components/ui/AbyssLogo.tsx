interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

const sizes = {
  sm: { img: 24, text: 14, gap: 6 },
  md: { img: 32, text: 18, gap: 8 },
  lg: { img: 48, text: 28, gap: 10 },
  xl: { img: 80, text: 48, gap: 14 },
};

export default function AbyssLogo({ size = 'md', showText = true }: Props) {
  const s = sizes[size];
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: s.gap }}>
      <img
        src="/logo.png"
        alt="ABYSS"
        width={s.img}
        height={s.img}
        style={{ filter: 'drop-shadow(0 0 8px rgba(0,180,216,0.4))' }}
      />
      {showText && (
        <span
          style={{
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: 300,
            fontSize: s.text,
            letterSpacing: '0.18em',
            color: 'var(--text-bright)',
            textTransform: 'uppercase',
          }}
        >
          ABYSS
        </span>
      )}
    </div>
  );
}
