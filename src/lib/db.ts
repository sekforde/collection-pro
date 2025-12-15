import { PrismaClient } from '../generated/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined
}

const pool =
  globalThis.__prismaPool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
  })

// @ts-expect-error attach to global for dev hot-reload
globalThis.__prismaPool = pool

const adapter = new PrismaPg(pool)

export const db =
  global.prisma ??
  new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  global.prisma = db
}
