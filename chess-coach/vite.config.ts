import { defineConfig } from 'vitest/config'

// base './' lets the built site work from any sub-path (GitHub Pages /personal-tools/chess-coach/).
export default defineConfig({
  base: './',
  worker: { format: 'es' },
  test: { environment: 'node', include: ['src/**/*.test.ts', 'tests/**/*.test.ts'], testTimeout: 120000 },
})
