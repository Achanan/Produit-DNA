import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // One real page per product, plus the home page.
      input: ['index.html', 'chaussettes.html', 'velo.html'],
      output: { manualChunks: (id) => (id.includes('framer-motion') || id.includes('motion-dom') ? 'motion' : undefined) },
    },
  },
})
