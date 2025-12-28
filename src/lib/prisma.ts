import { PrismaClient } from "@prisma/client";

// Prevent multiple instances of Prisma Client in development (hot-reloading)
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

function createPrismaClient() {
  try {
    // Use default constructor; generator was set to Rust-free engine (engineType: "client").
    return new PrismaClient();
  } catch (err) {
    // Re-throw but log helpful message
    console.error("Prisma initialization error:", err);
    throw err;
  }
}

export const prisma = global.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") global.prisma = prisma;
