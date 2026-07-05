import type { Config } from 'drizzle-kit';
import path from 'node:path';

export default {
  schema:  './lib/schema.ts',
  out:     './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.TURSO_DATABASE_URL ?? `file:${path.join(process.cwd(), 'data', 'app.db')}`,
  },
} satisfies Config;
