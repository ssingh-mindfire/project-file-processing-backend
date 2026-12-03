import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/tests/integration/**/*.test.ts'],
    setupFiles: ['./src/tests/setup/integration-setup.ts'],
    testTimeout: 15000,
    hookTimeout: 15000,
  },
});
