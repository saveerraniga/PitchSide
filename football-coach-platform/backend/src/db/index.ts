import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env and fill it in.");
}

// Only enable SSL if explicitly requested. Railway/Render's *internal*
// private-network Postgres connections (e.g. hostnames ending in
// .railway.internal) don't use SSL at all — forcing it there breaks the
// connection. If you switch to a public/proxied connection string that
// requires SSL, set DATABASE_SSL=true.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false,
});

export const db = drizzle(pool, { schema });
