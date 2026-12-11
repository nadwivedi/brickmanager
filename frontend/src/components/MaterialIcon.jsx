import { materialImage } from '../lib/stockImages';
import { MaterialArt } from './StockIllustrations';

/**
 * A raw material's picture, as on the dashboard's Stock Overview: the cement, sand or rakhad image picked
 * from its name (or a bag unit), drawn 1.55x so the picture's empty margin is trimmed; any other material
 * gets the plain crate drawing. className sets the box size (default: 36px, for a table row).
 */
export default function MaterialIcon({ name, unit, className = 'h-9 w-9' }) {
  const image = materialImage(name, unit);
  if (!image) return <MaterialArt name={name} className={`shrink-0 ${className}`} />;
  return (
    <span className={`flex shrink-0 items-center justify-center ${className}`} aria-hidden="true">
      <img src={image} alt="" draggable="false" className="h-full w-full object-contain" style={{ transform: 'scale(1.55)' }} />
    </span>
  );
}
