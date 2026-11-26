import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/helpers/env.setup.js'],
    testTimeout: 60000,
    hookTimeout: 120000,
    fileParallelism: false,
    include: ['tests/**/*.test.js'],
  },
});
