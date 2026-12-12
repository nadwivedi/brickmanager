import { BADGE_SIZES } from '../lib/appIcons';

// Circle behind the picture, by tone; light in dark mode too, as the pictures are drawn for a light circle
const CIRCLES = {
  blue: { bg: 'bg-[#eff6ff]', glow: 'rgba(37,99,235,0.35)' },
  emerald: { bg: 'bg-[#e8faf0]', glow: 'rgba(16,185,129,0.35)' },
  violet: { bg: 'bg-[#f5f3ff]', glow: 'rgba(124,58,237,0.35)' },
  orange: { bg: 'bg-[#faf1e6]', glow: 'rgba(249,115,22,0.3)' },
  lime: { bg: 'bg-[#e6f8ee]', glow: 'rgba(22,163,74,0.3)' },
  rose: { bg: 'bg-[#fbeef0]', glow: 'rgba(225,29,72,0.3)' },
};

/**
 * A picture icon in a light round container, with the same shadow and sizes as IconBadge.
 * zoom enlarges the picture so a margin or frame drawn in it falls outside the circle, and
 * shiftX / shiftY (% of the circle, + is right / down) centre artwork that is off-centre.
 * filter is a CSS filter for the picture.
 */
export default function ImageBadge({ image, tone = 'blue', zoom = 1.12, shiftX = 0, shiftY = 0, filter, size = 'lg' }) {
  const c = CIRCLES[tone] || CIRCLES.blue;
  const { box } = BADGE_SIZES[size] || BADGE_SIZES.lg;
  return (
    <span className={`icon-badge relative inline-block shrink-0 overflow-hidden rounded-full ${box} ${c.bg}`} style={{ '--badge-glow': c.glow }} aria-hidden="true">
      <img src={image} alt="" draggable="false" className="h-full w-full object-contain" style={{ transform: `scale(${zoom}) translate(${shiftX}%, ${shiftY}%)`, filter }} />
    </span>
  );
}
