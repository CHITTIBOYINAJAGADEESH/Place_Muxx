"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.changeUserRole = exports.getPendingVerifications = exports.getAuditLogs = exports.toggleUserActive = exports.verifyUser = exports.getAdminUsers = exports.getAdminDashboard = void 0;

const database_1 = require("../config/database");
const response_1 = require("../utils/response");
const auditService_1 = require("../services/auditService");

// GET /api/admin/dashboard
const getAdminDashboard = async (req, res) => {
    const [totalUsers, activeUsers, totalJobs, totalApplications, totalAssessments, recentUsers, pendingVerifications, recentAuditLogs, activeSessions] = await Promise.all([
        database_1.prisma.user.count(),
        database_1.prisma.user.count({ where: { is_active: true } }),
        database_1.prisma.job.count(),
        database_1.prisma.application.count(),
        database_1.prisma.assessment.count(),
        database_1.prisma.user.findMany({
            orderBy: { created_at: 'desc' },
            take: 5,
            include: { pii: true },
        }),
        database_1.prisma.verification.count({ where: { status: 'PENDING' } }),
        database_1.prisma.auditLog.findMany({
            orderBy: { created_at: 'desc' },
            take: 10,
            include: { user: { include: { pii: true } } },
        }),
        database_1.prisma.session.count(),
    ]);
    const usersByRole = await database_1.prisma.user.groupBy({
        by: ['role'],
        _count: { role: true },
    });
    (0, response_1.sendSuccess)(res, {
        stats: {
            total_users: totalUsers,
            active_users: activeUsers,
            total_jobs: totalJobs,
            total_applications: totalApplications,
            total_assessments: totalAssessments,
            pending_verifications: pendingVerifications,
            active_sessions: activeSessions,
        },
        users_by_role: usersByRole,
        recent_users: recentUsers,
        recent_audit_logs: recentAuditLogs,
    });
};
exports.getAdminDashboard = getAdminDashboard;

// GET /api/admin/users
const getAdminUsers = async (req, res) => {
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '20');
    const skip = (page - 1) * limit;
    const role = req.query.role;
    const search = req.query.search;
    const where = {};
    if (role)
        where.role = role;
    if (search)
        where.OR = [
            { email: { contains: search, mode: 'insensitive' } },
            { pii: { full_name: { contains: search, mode: 'insensitive' } } },
        ];
    const [users, total] = await Promise.all([
        database_1.prisma.user.findMany({
            where,
            include: { pii: true, verifications: true },
            orderBy: { created_at: 'desc' },
            skip,
            take: limit,
        }),
        database_1.prisma.user.count({ where }),
    ]);
    (0, response_1.sendSuccess)(res, { users, total, page, limit });
};
exports.getAdminUsers = getAdminUsers;

// PATCH /api/admin/users/:id/verify
const verifyUser = async (req, res) => {
    const { id } = req.params;
    const { status, notes } = req.body; // APPROVED | REJECTED
    if (!['APPROVED', 'REJECTED'].includes(status)) {
        (0, response_1.sendError)(res, 'Status must be APPROVED or REJECTED', 400);
        return;
    }
    await database_1.prisma.verification.updateMany({
        where: { user_id: id, status: 'PENDING' },
        data: {
            status,
            notes,
            verified_at: new Date(),
        },
    });
    if (status === 'APPROVED') {
        await database_1.prisma.user.update({ where: { id }, data: { is_verified: true } });
        try {
            const socketService = require("../services/socketService");
            socketService.createAndSendNotification(id, {
                text: "Your professional verification request has been APPROVED by system administration.",
                type: "VERIFICATION"
            });
        } catch (e) {
            console.error("Socket notify error:", e);
        }
    } else {
        try {
            const socketService = require("../services/socketService");
            socketService.createAndSendNotification(id, {
                text: "Your professional verification request was REJECTED by system administration.",
                type: "VERIFICATION"
            });
        } catch (e) {
            console.error("Socket notify error:", e);
        }
    }

    // Write audit log
    await (0, auditService_1.logAudit)({
        userId: req.user.userId, // Admin who did the action
        action: status === 'APPROVED' ? 'VERIFICATION_APPROVED' : 'VERIFICATION_REJECTED',
        metadata: { targetUserId: id, notes },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
    });

    (0, response_1.sendSuccess)(res, null, `User ${status.toLowerCase()} successfully.`);
};
exports.verifyUser = verifyUser;

// PATCH /api/admin/users/:id/toggle-active
const toggleUserActive = async (req, res) => {
    const { id } = req.params;
    const user = await database_1.prisma.user.findUnique({ where: { id } });
    if (!user) {
        (0, response_1.sendError)(res, 'User not found', 404);
        return;
    }
    await database_1.prisma.user.update({ where: { id }, data: { is_active: !user.is_active } });
    (0, response_1.sendSuccess)(res, null, `User ${user.is_active ? 'deactivated' : 'activated'} successfully.`);
};
exports.toggleUserActive = toggleUserActive;

// PATCH /api/admin/users/:id/role
const changeUserRole = async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    if (!['student', 'instructor', 'admin'].includes(role)) {
        (0, response_1.sendError)(res, 'Invalid role', 400);
        return;
    }
    const user = await database_1.prisma.user.findUnique({ where: { id } });
    if (!user) {
        (0, response_1.sendError)(res, 'User not found', 404);
        return;
    }
    const oldRole = user.role;
    await database_1.prisma.user.update({
        where: { id },
        data: { role },
    });
    
    // Log role change audit event
    await (0, auditService_1.logAudit)({
        userId: req.user.userId, // Action taken by admin
        action: 'ROLE_CHANGED',
        metadata: { targetUserId: id, oldRole, newRole: role },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
    });

    (0, response_1.sendSuccess)(res, null, `User role updated from ${oldRole} to ${role} successfully.`);
};
exports.changeUserRole = changeUserRole;

// GET /api/admin/audit-logs
const getAuditLogs = async (req, res) => {
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '50');
    const skip = (page - 1) * limit;
    const [logs, total] = await Promise.all([
        database_1.prisma.auditLog.findMany({
            orderBy: { created_at: 'desc' },
            include: { user: { include: { pii: true } } },
            skip,
            take: limit,
        }),
        database_1.prisma.auditLog.count(),
    ]);
    (0, response_1.sendSuccess)(res, { logs, total, page, limit });
};
exports.getAuditLogs = getAuditLogs;

// GET /api/admin/verifications
const getPendingVerifications = async (req, res) => {
    const verifications = await database_1.prisma.verification.findMany({
        where: { status: 'PENDING' },
        include: { user: { include: { pii: true } } },
        orderBy: { created_at: 'desc' },
    });
    (0, response_1.sendSuccess)(res, { verifications });
};
exports.getPendingVerifications = getPendingVerifications;