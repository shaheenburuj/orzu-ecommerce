import { createClient } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import path from 'path';
import fs from 'fs';
import * as schema from './schema';

// Production: TURSO_DATABASE_URL points at a hosted libSQL DB.
// Local dev: fall back to a file-backed SQLite under ./data/.
const envUrl = process.env.TURSO_DATABASE_URL;
const url =
  envUrl && envUrl.length > 0
    ? envUrl
    : `file:${path.join(process.cwd(), 'data', 'app.db')}`;
const authToken = process.env.TURSO_AUTH_TOKEN;

// Ensure data dir exists for the local file-URL case so first boot
// after `npm install` works without any extra setup.
if (url.startsWith('file:')) {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

const client = createClient(authToken ? { url, authToken } : { url });
export const db = drizzle(client, { schema });
export { schema };
