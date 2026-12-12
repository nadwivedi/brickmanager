import colors from 'tailwindcss/colors.js';
import plugin from 'tailwindcss/plugin.js';

// Light and dark colours for the whole app.
// The pages use ordinary Tailwind classes (bg-white, text-slate-800, border-rose-200 …). The shades listed here
// are turned into CSS variables that hold Tailwind's own colour in light mode and a dark counterpart when <html>
// has the `dark` class (set by src/lib/theme.js). Backgrounds, text and borders are separate, because the same
// shade needs a different dark colour in each: text-white stays white while bg-white becomes a dark card.
// Shades that are not listed (e.g. bg-primary-600, text-white) are the same in both modes.

const CARD = '#151e2f'; // cards, panels, inputs, popups
const PAGE = '#0c1322'; // page behind them, table heads

const HUES = ['blue', 'sky', 'cyan', 'indigo', 'violet', 'purple', 'pink', 'rose', 'red', 'orange', 'amber', 'lime', 'green', 'emerald', 'teal', 'primary'];

const channels = (hex) => hex.match(/[\da-f]{2}/gi).map(h => parseInt(h, 16));
const mix = (hex, base, part) => {
  const [a, b] = [channels(hex), channels(base)];
  return `#${a.map((v, i) => Math.round(v * part + b[i] * (1 - part)).toString(16).padStart(2, '0')).join('')}`;
};

export const themePalette = (primary) => {
  const palette = { ...Object.fromEntries(HUES.filter(h => h !== 'primary').map(h => [h, colors[h]])), slate: colors.slate, gray: colors.gray, primary };

  const neutral = {
    bg: { 50: PAGE, 100: '#202b3f', 200: '#2c3a52', 300: '#475569', 800: '#3d4d66' },
    text: { 300: '#56657c', 400: '#8391a7', 500: '#9aa8bc', 600: '#b4c0d0', 700: '#cbd5e1', 800: '#e2e8f0', 900: '#f1f5f9' },
    border: { 100: '#212c40', 200: '#2b3850', 300: '#3c4b64', 800: '#3d4d66' },
  };
  const dark = { bg: { slate: neutral.bg, gray: neutral.bg }, text: { slate: neutral.text, gray: neutral.text }, border: { slate: neutral.border, gray: neutral.border } };
  for (const hue of HUES) {
    const c = palette[hue];
    dark.bg[hue] = { 50: mix(c[500], CARD, 0.13), 100: mix(c[500], CARD, 0.24) };
    dark.text[hue] = { 500: c[400], 600: c[400], 700: mix(c[300], c[400], 0.5), 800: c[300], 900: c[200] };
    dark.border[hue] = { 100: mix(c[500], CARD, 0.22), 200: mix(c[500], CARD, 0.36), 300: mix(c[500], CARD, 0.55) };
  }

  const vars = { light: {}, dark: {} };
  const scales = {};
  for (const [kind, hues] of Object.entries(dark)) {
    scales[kind] = {};
    for (const [hue, shades] of Object.entries(hues)) {
      scales[kind][hue] = {};
      for (const [shade, hex] of Object.entries(shades)) {
        const name = `--${kind}-${hue}-${shade}`;
        vars.light[name] = channels(palette[hue][shade]).join(' ');
        vars.dark[name] = channels(hex).join(' ');
        scales[kind][hue][shade] = `rgb(var(${name}) / <alpha-value>)`;
      }
    }
  }
  vars.light['--bg-white'] = '255 255 255';
  vars.dark['--bg-white'] = channels(CARD).join(' ');
  scales.bg.white = 'rgb(var(--bg-white) / <alpha-value>)';

  return {
    theme: {
      backgroundColor: scales.bg,
      gradientColorStops: scales.bg,
      textColor: scales.text,
      borderColor: { ...scales.border, DEFAULT: scales.border.gray[200] },
      ringColor: scales.border,
      divideColor: scales.border,
    },
    plugin: plugin(({ addBase }) => addBase({ ':root': vars.light, '.dark': vars.dark })),
  };
};
