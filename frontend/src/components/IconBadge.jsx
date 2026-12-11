// Soft 3D icon in a light round container: tinted gradient, glossy top highlight,
// duotone icon (coloured stroke + faint fill) and a glow in the same colour.
const TONES = {
  blue: { bg: 'from-blue-100 via-blue-50 to-white', ring: 'ring-blue-200/80', icon: 'text-blue-600', glow: 'rgba(37,99,235,0.35)' },
  green: { bg: 'from-emerald-100 via-emerald-50 to-white', ring: 'ring-emerald-200/80', icon: 'text-emerald-600', glow: 'rgba(16,185,129,0.35)' },
  lime: { bg: 'from-green-100 via-lime-50 to-white', ring: 'ring-green-200/80', icon: 'text-green-600', glow: 'rgba(22,163,74,0.35)' },
  purple: { bg: 'from-violet-100 via-violet-50 to-white', ring: 'ring-violet-200/80', icon: 'text-violet-600', glow: 'rgba(124,58,237,0.35)' },
  orange: { bg: 'from-orange-100 via-orange-50 to-white', ring: 'ring-orange-200/80', icon: 'text-orange-500', glow: 'rgba(249,115,22,0.35)' },
  amber: { bg: 'from-amber-100 via-amber-50 to-white', ring: 'ring-amber-200/80', icon: 'text-amber-500', glow: 'rgba(245,158,11,0.4)' },
  red: { bg: 'from-rose-100 via-rose-50 to-white', ring: 'ring-rose-200/80', icon: 'text-rose-600', glow: 'rgba(225,29,72,0.35)' },
  sky: { bg: 'from-sky-100 via-sky-50 to-white', ring: 'ring-sky-200/80', icon: 'text-sky-600', glow: 'rgba(2,132,199,0.35)' },
};

const SIZES = {
  sm: { box: 'h-9 w-9', icon: 18 },
  md: { box: 'h-11 w-11', icon: 21 },
  lg: { box: 'h-12 w-12 md:h-14 md:w-14', icon: 24 },
};

export default function IconBadge({ icon: Icon, tone = 'blue', size = 'md', className = '' }) {
  const t = TONES[tone] || TONES.blue;
  const s = SIZES[size] || SIZES.md;
  return (
    <span
      className={`icon-badge relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ring-1 ring-inset ${t.bg} ${t.ring} ${s.box} ${className}`}
      style={{ '--badge-glow': t.glow }}
      aria-hidden="true"
    >
      {/* Glossy highlight on the top half */}
      <span className="pointer-events-none absolute inset-x-[18%] top-[6%] h-[42%] rounded-full bg-gradient-to-b from-white/90 to-white/0" />
      <Icon size={s.icon} strokeWidth={2.1} fill="currentColor" fillOpacity={0.16} className={`relative ${t.icon}`} />
    </span>
  );
}
