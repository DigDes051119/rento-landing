export function BottomEdgeWarp() {
  // Static displacement scale prevents Chromium from recompiling the 12-stage SVG filter on scroll start/stop
  const dispScale = 34;

  return (
    <>
      {/* Real optical refraction + chromatic aberration SVG filter */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed h-0 w-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter
            id="bottom-refraction"
            x="-5%"
            y="-5%"
            width="110%"
            height="110%"
            colorInterpolationFilters="sRGB"
          >
            {/* Cylindrical vertical lens displacement map (1 octave = 2x faster, identical after blur) */}
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.035"
              numOctaves="1"
              seed="3"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="3" result="softNoise" />

            {/* Red channel shifted slightly more for prismatic refraction */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="softNoise"
              scale={dispScale + 8}
              xChannelSelector="R"
              yChannelSelector="G"
              result="dispR"
            />
            <feColorMatrix
              in="dispR"
              type="matrix"
              values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="red"
            />

            {/* Green channel */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="softNoise"
              scale={dispScale}
              xChannelSelector="R"
              yChannelSelector="G"
              result="dispG"
            />
            <feColorMatrix
              in="dispG"
              type="matrix"
              values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
              result="green"
            />

            {/* Blue channel shifted slightly less */}
            <feDisplacementMap
              in="SourceGraphic"
              in2="softNoise"
              scale={Math.max(8, dispScale - 8)}
              xChannelSelector="R"
              yChannelSelector="G"
              result="dispB"
            />
            <feColorMatrix
              in="dispB"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
              result="blue"
            />

            {/* Recombine RGB channels for chromatic glass refraction */}
            <feBlend in="red" in2="green" mode="screen" result="rg" />
            <feBlend in="rg" in2="blue" mode="screen" result="refraction" />
          </filter>
        </defs>
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-48 overflow-hidden"
      >
        {/* Step 1: ultra-soft feathering transition (eliminates hard top line) */}
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: 'blur(2px) saturate(115%)',
            WebkitBackdropFilter: 'blur(2px) saturate(115%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, transparent 25%, rgba(0,0,0,0.4) 55%, black 85%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, transparent 25%, rgba(0,0,0,0.4) 55%, black 85%)',
          }}
        />

        {/* Step 2: feathered optical refraction & chromatic aberration (scoped to bottom h-32 where visible) */}
        <div
          className="absolute inset-x-0 bottom-0 h-32"
          style={{
            backdropFilter: 'url(#bottom-refraction) blur(6px) saturate(150%)',
            WebkitBackdropFilter:
              'url(#bottom-refraction) blur(6px) saturate(150%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 45%, black 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.35) 45%, black 100%)',
          }}
        />

        {/* Step 3: deep smooth blur right at the bottom edge */}
        <div
          className="absolute inset-0"
          style={{
            backdropFilter: 'blur(20px) saturate(170%) brightness(1.03)',
            WebkitBackdropFilter: 'blur(20px) saturate(170%) brightness(1.03)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, transparent 58%, rgba(0,0,0,0.45) 80%, black 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, transparent 58%, rgba(0,0,0,0.45) 80%, black 100%)',
          }}
        />

        {/* Subtle luminous fade into white at the very bottom */}
        <div
          className="absolute inset-x-0 bottom-0 h-24"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(230,242,253,0.22) 55%, rgba(255,255,255,0.72) 100%)',
          }}
        />
      </div>
    </>
  );
}
