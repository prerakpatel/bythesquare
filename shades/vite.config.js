import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// `--mode page` builds the private one-file preview (see scripts/inline_page.mjs).
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: mode === 'page'
    ? { outDir: 'dist-page', assetsInlineLimit: 1e6, cssCodeSplit: false, modulePreload: false }
    : {},
}))
