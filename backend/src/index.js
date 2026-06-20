"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const app_1 = __importDefault(require("./app"));
const database_1 = require("./config/database");
const config_1 = require("./config/config");
const socketService_1 = require("./services/socketService");
const startServer = async () => {
    try {
        // Test DB connection
        await database_1.prisma.$connect();
        console.log('✅ Database connected successfully');

        // Ensure roles are seeded
        try {
            const roleCount = await database_1.prisma.roleModel.count();
            if (roleCount === 0) {
                await database_1.prisma.roleModel.createMany({
                    data: [
                        { name: 'admin', description: 'Administrator with full system controls' },
                        { name: 'manager', description: 'Manager with dashboard stats access' },
                        { name: 'instructor', description: 'Instructor with student records access' },
                        { name: 'student', description: 'Student with profile access' },
                    ]
                });
                console.log('✅ Roles seeded successfully');
            }
        } catch (e) {
            console.error('⚠️ Failed to seed roles:', e);
        }

        // Ensure manager user is seeded
        try {
            const managerExists = await database_1.prisma.user.findUnique({
                where: { email: 'manager@placemux.com' }
            });
            if (!managerExists) {
                const bcrypt = require('bcryptjs');
                const passwordHash = await bcrypt.hash('Password123', 12);
                await database_1.prisma.user.create({
                    data: {
                        email: 'manager@placemux.com',
                        password_hash: passwordHash,
                        role: 'manager',
                        is_active: true,
                        is_verified: true,
                        pii: {
                            create: {
                                full_name: 'Demo Manager',
                                phone: '+919999999999'
                            }
                        }
                    }
                });
                console.log('✅ Demo Manager account seeded successfully: manager@placemux.com / Password123');
            }
        } catch (e) {
            console.error('⚠️ Failed to seed manager user:', e);
        }
        const server = app_1.default.listen(config_1.config.port, () => {
            console.log(`
╔══════════════════════════════════════════════╗
║          PlaceMux API Server                 ║
║  Port     : ${config_1.config.port}                          ║
║  Env      : ${config_1.config.nodeEnv.padEnd(12)}               ║
║  Health   : http://localhost:${config_1.config.port}/api/health ║
╚══════════════════════════════════════════════╝
      `);
        });
        server.on('error', async (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`\n❌ Error: Port ${config_1.config.port} is already in use. Please run: Get-Process -Id (Get-NetTCPConnection -LocalPort ${config_1.config.port}).OwningProcess | Stop-Process -Force`);
                await database_1.prisma.$disconnect();
                process.exit(1);
            } else {
                console.error('❌ Server error:', err);
            }
        });
        (0, socketService_1.initSocket)(server);
        // Graceful shutdown
        const shutdown = async (signal) => {
            console.log(`\n⚠️  ${signal} received. Shutting down gracefully...`);
            server.close(async () => {
                await database_1.prisma.$disconnect();
                console.log('✅ Server closed and DB disconnected.');
                process.exit(0);
            });
        };
        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));
    }
    catch (err) {
        console.error('❌ Failed to start server:', err);
        await database_1.prisma.$disconnect();
        process.exit(1);
    }
};
startServer();
//# sourceMappingURL=index.js.map
// Trigger reload for dotenv updates