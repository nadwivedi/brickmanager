import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from 'tailwindcss'
import autoprefixer from 'autoprefixer'
import tailwindConfig from './tailwind.config.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    postcss: {
      plugins: [
        // Passed in, not left for Tailwind to find: on recent Node versions Tailwind keeps the first copy it
        // loads, so edits to the config or themePalette.js were ignored until the dev server was restarted.
        // Imported here, Vite restarts itself when either file changes.
        tailwindcss(tailwindConfig),
        autoprefixer,
      ],
    },
  },
})
