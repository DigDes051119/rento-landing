export function BottomEdgeWarp() {
  return (
    <div
      aria-hidden="true"
      data-glass-ignore=""
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-44 overflow-hidden"
      style={{ transform: 'translateZ(0)', contain: 'strict' }}
    >
      {/* Single-pass GPU backdrop-filter with 6-stop cubic feather mask (3x lighter over WebGL, zero hard line) */}
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: 'blur(10px) saturate(145%) brightness(1.02)',
          WebkitBackdropFilter: 'blur(10px) saturate(145%) brightness(1.02)',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.04) 20%, rgba(0,0,0,0.16) 42%, rgba(0,0,0,0.45) 66%, rgba(0,0,0,0.82) 86%, black 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.04) 20%, rgba(0,0,0,0.16) 42%, rgba(0,0,0,0.45) 66%, rgba(0,0,0,0.82) 86%, black 100%)',
        }}
      />

      {/* Subtle luminous glass fade at the very bottom */}
      <div
        className="absolute inset-x-0 bottom-0 h-24"
        style={{
          background:
            'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(230,242,253,0.22) 55%, rgba(255,255,255,0.72) 100%)',
        }}
      />
    </div>
  );
}
