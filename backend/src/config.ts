import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { checkJwtSecret } from './secret.js';

try {
  process.loadEnvFile();
} catch {
  // no .env file: rely on real environment variables
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name} (see .env.example)`);
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 4000),
  databasePath: process.env.DATABASE_PATH ?? './data/app.db',
  jwtSecret: checkJwtSecret(required('JWT_SECRET')),
  corsOrigin: process.env.CORS_ORIGIN,
  // Behind one reverse proxy (e.g. Render), so req.ip is the visitor's address, not the proxy's.
  trustProxy: process.env.TRUST_PROXY === '1',
};

mkdirSync(dirname(config.databasePath), { recursive: true });
