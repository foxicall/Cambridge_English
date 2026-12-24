import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function source(path: string) {
  return fileURLToPath(new URL('./src/' + path, import.meta.url))
}

// The static GitHub Pages client shares the React UI. Next server routes
// and secrets stay out of this build.
export default defineConfig(({mode}) => ({
  define: {'process.env.NEXT_PUBLIC_PLAY_BUILD': JSON.stringify(mode === 'play' ? 'true' : 'false')},
  base: '/Cambridge_English/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        ...(mode === 'play' ? {} : { educator: fileURLToPath(new URL('./educator.html', import.meta.url)) }),
      },
      output: {
        // Keep shared browser libraries cacheable when lessons change.
        manualChunks: {
          framework: ['react', 'react-dom/client'],
          validation: ['zod'],
          exams: ['flyers', 'key', 'preliminary', 'first', 'drills'].map(name => source('data/exams/'+name+'.json')),
          speech: [source('lib/voice/library.json')],
        },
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
}))
