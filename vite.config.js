import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  esbuild: { jsx: 'automatic' },
  build: { assetsInlineLimit: 6 * 1024 * 1024 },
})
