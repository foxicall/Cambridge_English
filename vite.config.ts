import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function source(path: string) {
  return fileURLToPath(new URL('./src/' + path, import.meta.url))
}

// This target is a local-only client for GitHub Pages. Import only the
// shared pages and components, never Next's server layout or route handlers.
export default defineConfig({
  base: '/Cambridge_English/',
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Keep shared browser libraries cacheable when lessons change.
        manualChunks: { framework: ['react', 'react-dom/client'], validation: ['zod'] },
      },
    },
  },
  resolve: {
    alias: {
      '@': source('').slice(0, -1),
      'next/link': source('static/Link.tsx'),
      'next/image': source('static/Image.tsx'),
      'next/navigation': source('static/navigation.ts'),
    },
  },
})
