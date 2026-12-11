import { useId } from 'react';

// Small soft-3D illustrations for the dashboard's Stock Overview, lit from the top left.
// Each draws in a 64 x 64 box with a soft shadow underneath.

const uid = (id) => id.replace(/:/g, '');

/** Soft oval shadow on the ground. */
function GroundShadow({ id, cx = 32, cy = 56, rx = 24, ry = 4.5 }) {
  return (
    <>
      <defs>
        <radialGradient id={`sh-${id}`}>
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#sh-${id})`} />
    </>
  );
}

// Isometric projection: x runs down-right, y down-left, z up
const C = Math.cos(Math.PI / 6);
const iso = (x, y, z) => [(x - y) * C, (x + y) * 0.5 - z];
const pts = (list) => list.map(p => iso(...p).map(n => n.toFixed(2)).join(',')).join(' ');

/** One isometric box as its three visible faces. */
function IsoBox({ x, y, z, w, d, h, colors }) {
  const top = [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]];
  const left = [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]];
  const right = [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]];
  const edge = { stroke: colors.edge, strokeWidth: 0.12, strokeLinejoin: 'round' };
  return (
    <g>
      <polygon points={pts(left)} fill={colors.left} {...edge} />
      <polygon points={pts(right)} fill={colors.right} {...edge} />
      <polygon points={pts(top)} fill={colors.top} {...edge} />
    </g>
  );
}

// A pyramid of bricks: two columns on the ground, one on top of them, and a single brick at the top
const BW = 4, BD = 1.9, BH = 1.25, GAP = 0.18;
const BRICKS = [
  ...[0, 1, 2].flatMap(r => [0, 1].map(c => ({ x: c * (BW + GAP), y: r * (BD + GAP), z: 0 }))),
  ...[0, 1, 2].map(r => ({ x: (BW + GAP) / 2, y: r * (BD + GAP), z: BH + GAP })),
  { x: (BW + GAP) / 2, y: BD + GAP, z: 2 * (BH + GAP) },
].sort((a, b) => (a.z - b.z) || ((a.x + a.y) - (b.x + b.y)));

/**
 * scale: 1 for the biggest brick type; a smaller brick type gets a slightly smaller stack (e.g. 0.84).
 * The stack stays centred and standing on the same ground line.
 */
export function BricksArt({ className = '', scale = 1 }) {
  const id = uid(useId());
  const colors = { top: '#f29468', left: '#d8613a', right: '#b4472a', edge: '#fde3d6' };
  // Fit the stack into the box: scale the iso units, centre across and stand it on the ground at y = 52
  const k = 4.1 * scale;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <GroundShadow id={id} cy={55} rx={25 * scale} />
      <g transform={`translate(${(32 - 0.875 * k).toFixed(2)} ${(52 - 7.17 * k).toFixed(2)}) scale(${k})`}>
        {BRICKS.map((b, i) => <IsoBox key={i} {...b} w={BW} d={BD} h={BH} colors={colors} />)}
      </g>
    </svg>
  );
}

// Outline of the filled sack: pinched corners, the long sides bulging out like a pillow
const SACK = 'M15.5 12 Q32 9 48.5 12 Q52.5 22 52 33.5 Q52.5 45 48.5 55 Q32 58 15.5 55 Q11.5 45 12 33.5 Q11.5 22 15.5 12 Z';

/** A plump, filled 50 kg cement sack (bori) of brown kraft paper, standing upright. */
export function CementBagArt({ className = '' }) {
  const id = uid(useId());
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <GroundShadow id={id} cy={57.5} rx={22} ry={4.2} />
      <defs>
        {/* Kraft paper: lit from the top left, darker towards the right */}
        <linearGradient id={`bag-${id}`} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="#dfbd92" />
          <stop offset="50%" stopColor="#c99d6c" />
          <stop offset="100%" stopColor="#a1743f" />
        </linearGradient>
        {/* Rounded fullness on the upper left of the bulge */}
        <radialGradient id={`bulge-${id}`} cx="0.36" cy="0.32" r="0.55">
          <stop offset="0%" stopColor="#fff3dd" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fff3dd" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`lbl-${id}`} cx="0.38" cy="0.32" r="0.75">
          <stop offset="0%" stopColor="#6f4529" />
          <stop offset="100%" stopColor="#3f2615" />
        </radialGradient>
        {/* Matte paper grain */}
        <filter id={`grain-${id}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  0 0 0 0.55 0" />
        </filter>
        <clipPath id={`clip-${id}`}><path d={SACK} /></clipPath>
      </defs>

      <path d={SACK} fill={`url(#bag-${id})`} />
      <g clipPath={`url(#clip-${id})`}>
        <rect x="10" y="8" width="44" height="52" filter={`url(#grain-${id})`} opacity="0.35" />
        <path d={SACK} fill={`url(#bulge-${id})`} />
        {/* Sewn hems along the top and bottom: a darker band with a dashed stitch */}
        <path d="M10 8 H54 V14.6 Q32 11.8 10 14.6 Z" fill="#8a5f35" opacity="0.28" />
        <path d="M10 60 H54 V52.4 Q32 55.6 10 52.4 Z" fill="#6f4a27" opacity="0.32" />
        {/* Soft vertical creases where the paper folds around the fill */}
        <path d="M19 16 Q17.5 33.5 19 52" stroke="#fff4e0" strokeWidth="1.2" fill="none" opacity="0.35" />
        <path d="M45.5 16 Q47.5 33.5 45.5 52" stroke="#6b4523" strokeWidth="1.2" fill="none" opacity="0.22" />
      </g>
      <path d="M16.5 13.6 Q32 11 47.5 13.6" stroke="#5e3d1f" strokeWidth="0.75" strokeDasharray="1.5 1.1" fill="none" strokeLinecap="round" />
      <path d="M16.5 53.4 Q32 56.2 47.5 53.4" stroke="#5e3d1f" strokeWidth="0.75" strokeDasharray="1.5 1.1" fill="none" strokeLinecap="round" />
      {/* Creased, folded-over corners */}
      <path d="M15.5 12 L19.6 12.4 Q17 14 16.6 16.6 Z" fill="#a77a4a" />
      <path d="M48.5 12 L44.4 12.4 Q47 14 47.4 16.6 Z" fill="#8b5f33" />
      <path d="M15.5 55 L19.6 54.6 Q17 53 16.6 50.4 Z" fill="#8f6438" />
      <path d="M48.5 55 L44.4 54.6 Q47 53 47.4 50.4 Z" fill="#7a5129" />

      {/* Printed round label */}
      <circle cx="32" cy="33.5" r="10.6" fill="#f1dcbc" opacity="0.45" />
      <circle cx="32" cy="33.5" r="9.2" fill={`url(#lbl-${id})`} />
      <circle cx="32" cy="33.5" r="7.7" fill="none" stroke="#d9b483" strokeWidth="0.45" opacity="0.7" />
      <text x="32" y="33.4" textAnchor="middle" fontFamily="Poppins, Inter, Arial, sans-serif" fontWeight="800" fontSize="4.4" fill="#f6e3c4">50kg</text>
      <text x="32" y="37.9" textAnchor="middle" fontFamily="Poppins, Inter, Arial, sans-serif" fontWeight="700" fontSize="2.7" letterSpacing="0.35" fill="#e2c193">CEMENT</text>
    </svg>
  );
}

// Fixed scatter of grains, so the texture is the same on every render
const GRAINS = Array.from({ length: 46 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.6789;
  const u = a - Math.floor(a);
  const v = b - Math.floor(b);
  const y = 22 + v * 30; // 22..52
  const half = ((y - 18) / 34) * 24; // the cone widens towards the base
  return { x: 32 + (u * 2 - 1) * half * 0.85, y, r: 0.35 + (i % 3) * 0.15, light: i % 4 === 0 };
});

export function SandArt({ className = '' }) {
  const id = uid(useId());
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <GroundShadow id={id} cy={54.5} rx={27} ry={4.8} />
      <defs>
        <linearGradient id={`sand-${id}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#f6dfad" />
          <stop offset="50%" stopColor="#e7c486" />
          <stop offset="100%" stopColor="#c99c5c" />
        </linearGradient>
      </defs>
      {/* Cone with a softly rounded peak and a curved base */}
      <path d="M6.5 51 Q15 38 27 21 Q32 15.5 37 21 Q49 38 57.5 51 Q32 57 6.5 51 Z" fill={`url(#sand-${id})`} />
      {/* Light down the lit (left) slope */}
      <path d="M28 21.5 Q22 33 14 47 Q19 45 23 46 Q26 33 30.5 21 Z" fill="#fff6df" opacity="0.45" />
      {GRAINS.map((g, i) => (
        <circle key={i} cx={g.x.toFixed(2)} cy={g.y.toFixed(2)} r={g.r} fill={g.light ? '#fff3d6' : '#a97a3e'} opacity={g.light ? 0.7 : 0.38} />
      ))}
    </svg>
  );
}

/** Fly ash (rakhad): a cone of fine, slightly bluish grey powder with a dusty base. */
export function FlyAshArt({ className = '' }) {
  const id = uid(useId());
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <GroundShadow id={id} cy={54.5} rx={27} ry={4.8} />
      <defs>
        <linearGradient id={`ash-${id}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#eef1f6" />
          <stop offset="50%" stopColor="#c9d0db" />
          <stop offset="100%" stopColor="#97a1b1" />
        </linearGradient>
        <radialGradient id={`puff-${id}`}>
          <stop offset="0%" stopColor="#dfe4ec" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#dfe4ec" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* A softer, rounder cone than sand: powder settles flatter */}
      <path d="M6 51 Q14 40 25 24 Q32 16.5 39 24 Q50 40 58 51 Q32 57 6 51 Z" fill={`url(#ash-${id})`} />
      <path d="M27 23 Q20 34 13.5 47 Q18.5 45 22.5 46 Q25.5 34 30.5 22.2 Z" fill="#ffffff" opacity="0.45" />
      {GRAINS.map((g, i) => (
        <circle key={i} cx={g.x.toFixed(2)} cy={g.y.toFixed(2)} r={g.r * 0.6} fill={g.light ? '#ffffff' : '#7d889a'} opacity={g.light ? 0.75 : 0.25} />
      ))}
      {/* Dust settling around the base */}
      <ellipse cx="12" cy="50.5" rx="7" ry="2.6" fill={`url(#puff-${id})`} />
      <ellipse cx="52" cy="50.5" rx="7" ry="2.6" fill={`url(#puff-${id})`} />
    </svg>
  );
}

// Rounded stones, back to front: [cx, cy, rx, ry, rotation]
const STONES = [
  [22, 36, 9, 7, -12], [38, 33, 10, 7.5, 10], [30, 28, 8, 6, 0],
  [14, 46, 8.5, 6.5, 8], [29, 45, 10, 7.5, -6], [45, 45, 9, 7, 14], [50, 38, 6.5, 5, -10],
];

export function StonesArt({ className = '' }) {
  const id = uid(useId());
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <GroundShadow id={id} cy={54} rx={27} ry={4.6} />
      <defs>
        <radialGradient id={`st-${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0%" stopColor="#eceef1" />
          <stop offset="55%" stopColor="#b9bec6" />
          <stop offset="100%" stopColor="#868c96" />
        </radialGradient>
      </defs>
      {STONES.map(([cx, cy, rx, ry, rot], i) => (
        <g key={i} transform={`rotate(${rot} ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#st-${id})`} stroke="#7b818b" strokeOpacity="0.35" strokeWidth="0.5" />
          <ellipse cx={cx - rx * 0.32} cy={cy - ry * 0.4} rx={rx * 0.32} ry={ry * 0.2} fill="#ffffff" opacity="0.5" />
        </g>
      ))}
    </svg>
  );
}

/** Any other material: a plain blue crate. */
export function CrateArt({ className = '' }) {
  const id = uid(useId());
  const colors = { top: '#93b4f5', left: '#4f7fe0', right: '#3463c4', edge: '#e0e9fd' };
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <GroundShadow id={id} cy={54} rx={22} />
      <g transform="translate(32 32) scale(3.2)">
        <IsoBox x={-3.4} y={-3.4} z={-2.6} w={6.8} d={6.8} h={5.6} colors={colors} />
      </g>
    </svg>
  );
}

/** The illustration for a raw material, picked from its name. */
export function MaterialArt({ name = '', className = '' }) {
  const n = name.toLowerCase();
  if (/cement/.test(n)) return <CementBagArt className={className} />;
  if (/rakhad|ash|dust|powder/.test(n)) return <FlyAshArt className={className} />;
  if (/sand|reti/.test(n)) return <SandArt className={className} />;
  if (/stone|gravel|gitti|aggregate|chip|metal/.test(n)) return <StonesArt className={className} />;
  return <CrateArt className={className} />;
}
