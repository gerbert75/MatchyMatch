import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  test: {
    // Run tests in a Node environment (no browser needed for data tests)
    environment: 'node',
    // Glob patterns for test files
    include: ['src/**/__tests__/**/*.test.{js,jsx,ts,tsx}'],
    // Coverage configuration (used by `npm run test:coverage`)
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/data/**/*.js'],
    },
  },
})
