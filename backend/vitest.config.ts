import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: { include: ['src/**'], exclude: ['src/server.ts', 'src/seed.ts', 'src/config.ts'], reporter: ['text', 'html'] },
  },
});
