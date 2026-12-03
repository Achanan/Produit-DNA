import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: { manualChunks: (id) => (id.includes('framer-motion') || id.includes('motion-dom') ? 'motion' : undefined) },
    },
  },
})
