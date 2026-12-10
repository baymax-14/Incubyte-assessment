import { defineConfig, devices } from 'playwright/test';

// The e2e run gets its own API (port 4100) on a fresh, seeded database and its own Vite server (5174),
// so it never touches the development data or servers.
const API_PORT = 4100;
const WEB_PORT = 5174;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: { baseURL: `http://localhost:${WEB_PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      cwd: '../backend',
      command: `node -e "require('fs').rmSync('data/e2e.db',{force:true})" && npm run seed && npm start`,
      port: API_PORT,
      reuseExistingServer: false,
      env: {
        PORT: String(API_PORT),
        DATABASE_PATH: './data/e2e.db',
        JWT_SECRET: 'e2e-only-secret-not-used-anywhere-else-0123456789',
        ADMIN_EMAIL: 'admin@e2e.test',
        ADMIN_PASSWORD: 'e2e-admin-password',
      },
    },
    {
      command: `npx vite build && npx vite preview --port ${WEB_PORT} --strictPort`, // the production build, like a real user gets
      port: WEB_PORT,
      reuseExistingServer: false,
      env: { API_URL: `http://localhost:${API_PORT}` },
    },
  ],
});
