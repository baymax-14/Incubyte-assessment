import { config } from './config.js';
import { openDatabase } from './db.js';
import { createApp } from './app.js';

const app = createApp({
  db: openDatabase(config.databasePath),
  jwtSecret: config.jwtSecret,
  now: () => new Date(),
  corsOrigin: config.corsOrigin,
});

if (config.trustProxy) app.set('trust proxy', 1);

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
