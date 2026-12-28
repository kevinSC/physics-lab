import { defineConfig } from 'vite'

export default defineConfig({
  // Keep the stylesheet readable without requiring a native CSS minifier.
  build: { cssMinify: false },
})
