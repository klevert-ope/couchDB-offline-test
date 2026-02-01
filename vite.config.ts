import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cjsInterop } from 'vite-plugin-cjs-interop'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    cjsInterop({
      dependencies: [
        'pouchdb',
        'pouchdb-find',
        'pouchdb-adapter-idb',
        'spark-md5',
        'vuvuzela',
        'events',
      ],
    }),
  ],
  optimizeDeps: {
    exclude: ['pouchdb', 'pouchdb-find', 'pouchdb-adapter-idb'],
    include: ['events', 'spark-md5', 'vuvuzela'],
  },
  define: {
    global: 'globalThis',
  },
})
