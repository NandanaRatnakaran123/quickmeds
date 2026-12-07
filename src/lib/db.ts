import { PrismaClient } from "@prisma/client";
import { demoDb } from "./demo/db";
import { isDemo } from "./demo/mode";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db: PrismaClient = isDemo ? (demoDb as unknown as PrismaClient) : (globalForPrisma.prisma ?? new PrismaClient());

// Reuse one client across hot reloads in development.
if (!isDemo && process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
