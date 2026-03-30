export function DepthGradient() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        background: `
          radial-gradient(
            ellipse 120% 70% at 50% -5%,
            #0D3347 0%,
            #0A2535 35%,
            #051520 62%,
            #000000 100%
          ),
          linear-gradient(
            180deg,
            rgba(13,51,71,0.22) 0%,
            rgba(10,37,53,0.16) 25%,
            rgba(5,21,32,0.42) 58%,
            rgba(0,0,0,0.9) 100%
          )
        `,
      }}
    />
  );
}

