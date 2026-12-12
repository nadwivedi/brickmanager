import { themePalette } from './themePalette.js'

// App accent. Every button, active nav item, focus ring and popup header
// reads from this scale, so changing it re-themes the whole app.
const primary = {
  50: '#eff6ff',
  100: '#dbeafe',
  200: '#bfdbfe',
  300: '#93c5fd',
  400: '#60a5fa',
  500: '#3b82f6',
  600: '#2563eb',
  700: '#1d4ed8',
  800: '#1e40af',
  900: '#1e3a8a',
};

// Light / dark colours behind the ordinary classes; see themePalette.js
const palette = themePalette(primary)

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      ...palette.theme,
      colors: {
        primary,
        brand: {
          DEFAULT: '#2563eb',
          dark: '#1d4ed8',
          light: '#bfdbfe',
        }
      },
      fontFamily: {
        sans: ['Poppins', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [palette.plugin],
}
