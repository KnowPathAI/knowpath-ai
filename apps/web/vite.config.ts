import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          groups: [{ name: 'vendor', test: /[\\/]node_modules[\\/]/, maxSize: 400_000 }],
        },
      },
    },
  },
  test: {
    pool: process.platform === 'win32' ? 'vmThreads' : 'forks',
    maxWorkers: 2,
    // vmThreads (Windows) cannot load react-router unless Vite transforms it.
    deps: { optimizer: { client: { enabled: true, include: ['react-router-dom'] } } },
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    exclude: ['tests/ui/**', 'node_modules/**'],
  },
})
