"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const express = require("express");
const database_1 = require("../config/database");
const response_1 = require("../utils/response");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = express.Router();

// GET /api/dashboard/stats
router.get("/stats", authMiddleware_1.authenticate, rbacMiddleware_1.authorize("admin", "manager", "instructor"), async (req, res) => {
    try {
        const [totalUsers, activeUsers, roleGroups, recentLogins] = await Promise.all([
            database_1.prisma.user.count(),
            database_1.prisma.user.count({ where: { is_active: true } }),
            database_1.prisma.user.groupBy({
                by: ['role'],
                _count: { role: true }
            }),
            database_1.prisma.loginHistory.findMany({
                take: 10,
                orderBy: { login_time: 'desc' },
                include: {
                    user: {
                        include: { pii: true }
                    }
                }
            })
        ]);

        const usersByRole = roleGroups.map(group => ({
            role: group.role,
            count: group._count.role
        }));

        const loginStatistics = recentLogins.map(log => ({
            id: log.id,
            email: log.user?.email,
            full_name: log.user?.pii?.full_name || "",
            role: log.user?.role,
            ip_address: log.ip_address,
            user_agent: log.user_agent,
            login_time: log.login_time
        }));

        (0, response_1.sendSuccess)(res, {
            total_users: totalUsers,
            active_users: activeUsers,
            users_by_role: usersByRole,
            login_statistics: loginStatistics
        }, "Dashboard stats retrieved successfully.");
    } catch (err) {
        console.error(err);
        (0, response_1.sendError)(res, "Failed to retrieve dashboard stats", 500);
    }
});

exports.default = router;
