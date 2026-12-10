/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// The config runs in Node; declared here so the app's browser types don't pull in all of @types/node.
declare const process: { env: Record<string, string | undefined> };

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // In development the API runs separately; proxy keeps requests same-origin.
  server: { proxy: { '/api': process.env.API_URL ?? 'http://localhost:4000' } }, // the e2e run points this at its own API
  test: { environment: 'jsdom', setupFiles: ['./src/test-setup.ts'], include: ['src/**/*.test.{ts,tsx}'] },
});
