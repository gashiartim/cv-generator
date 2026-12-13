import { defineConfig } from 'vitest/config'

// Separate from vite.config.ts: tests need no TanStack Start, React or Tailwind plugins.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'vite-plugins/**/*.test.ts'],
  },
})
