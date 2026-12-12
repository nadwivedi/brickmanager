import IconBadge from './IconBadge';
import ImageBadge from './ImageBadge';

/**
 * An icon in the dashboard's round badge style.
 * icon: an entry of APP_ICONS (lib/appIcons.js), or a plain icon component for things the dashboard has no
 *   icon for; that one is drawn in an IconBadge of the given tone.
 * size: a key of BADGE_SIZES.
 */
export default function AppIcon({ icon, tone = 'blue', size = 'sm' }) {
  if (icon.image) return <ImageBadge {...icon} size={size} />;
  if (icon.glyph) return <IconBadge icon={icon.glyph} tone={icon.tone} size={size} />;
  return <IconBadge icon={icon} tone={tone} size={size} />;
}
