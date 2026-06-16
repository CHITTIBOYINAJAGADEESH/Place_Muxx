"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;

const client_1 = require("@prisma/client");

const globalForPrisma = globalThis;

exports.prisma = globalForPrisma.prisma ??
    new client_1.PrismaClient({
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });

// Query logging and Raw Query blocking middleware
exports.prisma.$use(async (params, next) => {
    // 9. Prisma Security - Prevent raw queries
    if (params.action === 'queryRaw' || params.action === 'executeRaw') {
        throw new Error('Raw queries are strictly forbidden. Use parameterized Prisma operations.');
    }

    const start = Date.now();
    const result = await next(params);
    const duration = Date.now() - start;

    if (process.env.NODE_ENV === 'development') {
        console.log(`[Prisma Query] ${params.model || 'System'}.${params.action} took ${duration}ms`);
    }

    return result;
});

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = exports.prisma;
}