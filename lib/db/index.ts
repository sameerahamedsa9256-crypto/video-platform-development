import 'server-only'

import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForDatabase = globalThis as typeof globalThis & { streamtubePool?: Pool }

export const pool = globalForDatabase.streamtubePool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
})

if (process.env.NODE_ENV !== 'production') globalForDatabase.streamtubePool = pool

export const db = drizzle(pool, { schema })
