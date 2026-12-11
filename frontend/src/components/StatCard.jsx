import IconBadge from './IconBadge';

const TONES = {
  blue: { card: 'from-blue-50 to-sky-50 border-blue-200', icon: 'bg-blue-600', value: 'text-blue-700' },
  emerald: { card: 'from-emerald-50 to-teal-50 border-emerald-200', icon: 'bg-emerald-600', value: 'text-emerald-700' },
  teal: { card: 'from-teal-50 to-cyan-50 border-teal-200', icon: 'bg-teal-600', value: 'text-teal-700' },
  indigo: { card: 'from-indigo-50 to-violet-50 border-indigo-200', icon: 'bg-indigo-600', value: 'text-indigo-700' },
  amber: { card: 'from-amber-50 to-orange-50 border-amber-200', icon: 'bg-amber-500', value: 'text-amber-700' },
  rose: { card: 'from-rose-50 to-pink-50 border-rose-200', icon: 'bg-rose-600', value: 'text-rose-700' },
  violet: { card: 'from-violet-50 to-purple-50 border-violet-200', icon: 'bg-violet-600', value: 'text-violet-700' },
  orange: { card: 'from-orange-50 to-amber-50 border-orange-200', icon: 'bg-orange-500', value: 'text-orange-700' },
  lime: { card: 'from-green-50 to-lime-50 border-green-200', icon: 'bg-green-600', value: 'text-green-700' },
  slate: { card: 'from-slate-50 to-gray-50 border-slate-200', icon: 'bg-slate-600', value: 'text-slate-800' },
};

// Circle behind an image icon, by card tone
const IMAGE_CIRCLE = {
  blue: { bg: 'bg-blue-50', glow: 'rgba(37,99,235,0.35)' },
  emerald: { bg: 'bg-[#e8faf0]', glow: 'rgba(16,185,129,0.35)' },
  violet: { bg: 'bg-violet-50', glow: 'rgba(124,58,237,0.35)' },
  orange: { bg: 'bg-[#faf1e6]', glow: 'rgba(249,115,22,0.3)' },
  lime: { bg: 'bg-[#e6f8ee]', glow: 'rgba(22,163,74,0.3)' },
  rose: { bg: 'bg-[#fbeef0]', glow: 'rgba(225,29,72,0.3)' },
};

/**
 * Tinted summary tile: round icon, big value, label and an optional hint.
 * badge: an IconBadge tone (e.g. 'blue') to show the soft 3D icon instead of the solid circle.
 * decor: a large faded icon drawn on the right of the card, in the card's colour.
 * decorImage: a picture to use as that faded right-side icon instead (its white background is blended away).
 *   decorOpacity and decorWidth ([phones, wider screens] in px) adjust how strong and how big it is.
 *   decorCrop { x, y, w, h, ratio } shows only part of the picture (x/y/w/h as fractions of it, ratio = its
 *   width / height); decorFilter is a CSS filter, e.g. to lighten a tinted background so it blends away.
 * image: a picture to use as the round icon instead, e.g. an imported asset. It sits in a light circle in the
 *   card's colour; imageZoom enlarges it so a margin or frame drawn in the picture falls outside the circle,
 *   and imageShiftX / imageShiftY (% of the circle, + is right / down) centre a picture whose artwork is off-centre.
 */
export default function StatCard({ icon: Icon, label, value, hint, tone = 'blue', badge, decor: Decor, decorImage, decorOpacity = 0.7, decorWidth = [64, 76], decorCrop, decorFilter, image, imageZoom = 1.12, imageShiftX = 0, imageShiftY = 0 }) {
  const t = TONES[tone] || TONES.blue;
  return (
    <div className={`relative overflow-hidden rounded-xl border-2 bg-gradient-to-r p-3 md:px-4 md:py-4 ${t.card}`}>
      {decorImage && decorCrop && (
        // Only the cropped part of the picture is shown, at decorWidth wide
        <span
          aria-hidden="true"
          className="stat-decor pointer-events-none absolute -right-2 top-1/2 -translate-y-1/2 overflow-hidden mix-blend-multiply md:right-3"
          style={{
            opacity: decorOpacity,
            aspectRatio: `${decorCrop.w * decorCrop.ratio} / ${decorCrop.h}`,
            '--decor-w': `${decorWidth[0]}px`, '--decor-w-md': `${decorWidth[1]}px`,
          }}
        >
          <img
            src={decorImage}
            alt=""
            draggable="false"
            className="absolute max-w-none"
            style={{
              width: `${100 / decorCrop.w}%`,
              left: `${(-decorCrop.x / decorCrop.w) * 100}%`,
              top: `${(-decorCrop.y / decorCrop.h) * 100}%`,
              filter: decorFilter,
            }}
          />
        </span>
      )}
      {decorImage && !decorCrop && (
        <img
          src={decorImage}
          alt=""
          aria-hidden="true"
          draggable="false"
          className="stat-decor pointer-events-none absolute -right-2 top-1/2 h-auto -translate-y-1/2 object-contain mix-blend-multiply md:right-3"
          style={{ opacity: decorOpacity, '--decor-w': `${decorWidth[0]}px`, '--decor-w-md': `${decorWidth[1]}px` }}
        />
      )}
      {!decorImage && Decor && (
        <Decor
          aria-hidden="true"
          strokeWidth={1.5}
          className={`pointer-events-none absolute -right-2 top-1/2 h-16 w-16 -translate-y-1/2 opacity-[0.13] md:right-3 md:h-[76px] md:w-[76px] ${t.value}`}
        />
      )}
      <div className="relative flex flex-col gap-1.5 md:flex-row md:items-center md:gap-3">
        {image && (
          // Same size and shadow as IconBadge "lg"
          <span className={`icon-badge relative h-12 w-12 shrink-0 overflow-hidden rounded-full md:h-14 md:w-14 ${(IMAGE_CIRCLE[tone] || IMAGE_CIRCLE.blue).bg}`} style={{ '--badge-glow': (IMAGE_CIRCLE[tone] || IMAGE_CIRCLE.blue).glow }}>
            <img src={image} alt="" draggable="false" className="h-full w-full object-contain" style={{ transform: `scale(${imageZoom}) translate(${imageShiftX}%, ${imageShiftY}%)` }} />
          </span>
        )}
        {!image && Icon && badge && <IconBadge icon={Icon} tone={badge} size="lg" />}
        {!image && Icon && !badge && (
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white md:h-11 md:w-11 ${t.icon}`}>
            <Icon size={20} />
          </span>
        )}
        <div className={`min-w-0 ${Decor || decorImage ? 'md:pr-20' : ''}`}>
          <p className={`truncate text-xl font-bold leading-tight md:text-2xl ${t.value}`} title={typeof value === 'string' ? value : undefined}>{value}</p>
          <p className="mt-0.5 text-xs font-semibold text-slate-700 md:text-sm">{label}</p>
          {hint && <p className="hidden truncate text-xs text-slate-500 md:block">{hint}</p>}
        </div>
      </div>
    </div>
  );
}
