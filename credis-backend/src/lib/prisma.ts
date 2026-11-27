import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client/index.js";

const connectionString = `${process.env.DATABASE_URL}`;

// Supabase's pooler drops idle connections, so recycle them before that
// happens and keep live ones alive to avoid "Connection terminated unexpectedly".
const adapter = new PrismaPg({
  connectionString,
  max: 5,
  idleTimeoutMillis: 10_000,
  connectionTimeoutMillis: 15_000,
  keepAlive: true,
});
const prisma = new PrismaClient({ adapter });

export { prisma };
