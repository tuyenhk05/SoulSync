export function AuroraBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {/* lớp nền sáng cơ bản */}
      <div className="absolute inset-0 bg-[#F4F2FB]" />

      {/* các quầng màu tím trôi nhẹ */}
      <div
        className="animate-aura-drift absolute -top-32 -left-24 h-[26rem] w-[26rem] rounded-full opacity-60 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at center, rgba(124,92,255,0.35), transparent 65%)',
        }}
      />
      <div
        className="animate-aura-drift absolute top-1/3 -right-32 h-[24rem] w-[24rem] rounded-full opacity-50 blur-3xl"
        style={{
          animationDelay: '-9s',
          background:
            'radial-gradient(circle at center, rgba(209,110,255,0.32), transparent 65%)',
        }}
      />
      <div
        className="animate-aura-drift absolute -bottom-40 left-1/4 h-[28rem] w-[28rem] rounded-full opacity-40 blur-3xl"
        style={{
          animationDelay: '-17s',
          background:
            'radial-gradient(circle at center, rgba(56,189,248,0.28), transparent 65%)',
        }}
      />

      {/* hạt sao lấp lánh tinh tế */}
      <div className="absolute inset-0">
        {STARS.map((s, i) => (
          <span
            key={i}
            className="animate-twinkle absolute rounded-full bg-soul-400"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.r,
              height: s.r,
              animationDelay: `${s.d}s`,
              opacity: 0.4,
            }}
          />
        ))}
      </div>

      {/* lớp phủ sáng để chữ luôn dễ đọc */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/10 to-white/30" />
    </div>
  );
}

const STARS = Array.from({ length: 26 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const rnd = seed / 233280;
  const rnd2 = ((i * 4177 + 12345) % 104729) / 104729;
  return {
    x: rnd * 100,
    y: rnd2 * 100,
    r: 2 + (i % 3),
    d: (i % 7) * 0.6,
  };
});
