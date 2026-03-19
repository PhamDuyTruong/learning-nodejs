/**
 * MVC - MODEL: Prisma Client (single instance, tránh mở nhiều kết nối DB)
 * Trong phỏng vấn: Singleton pattern cho DB client
 */
import { PrismaClient } from '.prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
