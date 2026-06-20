"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const express = require("express");
const database_1 = require("../config/database");
const response_1 = require("../utils/response");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = express.Router();

// GET /api/users
router.get("/", authMiddleware_1.authenticate, rbacMiddleware_1.authorize("admin", "manager"), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const search = req.query.search || "";
        const role = req.query.role || "";
        const skip = (page - 1) * limit;

        const where = {
            OR: [
                { email: { contains: search, mode: 'insensitive' } },
                { pii: { full_name: { contains: search, mode: 'insensitive' } } }
            ]
        };

        if (role) {
            where.role = role.toLowerCase();
        }

        const [users, total] = await Promise.all([
            database_1.prisma.user.findMany({
                where,
                include: {
                    pii: true,
                    profile: true
                },
                skip,
                take: limit,
                orderBy: { created_at: 'desc' }
            }),
            database_1.prisma.user.count({ where })
        ]);

        const formatted = users.map(u => ({
            id: u.id,
            email: u.email,
            role: u.role,
            is_active: u.is_active,
            is_verified: u.is_verified,
            full_name: u.pii?.full_name || "",
            phone: u.pii?.phone || "",
            created_at: u.created_at
        }));

        (0, response_1.sendSuccess)(res, {
            records: formatted,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }, "Users retrieved successfully.");
    } catch (err) {
        console.error(err);
        (0, response_1.sendError)(res, "Failed to retrieve users", 500);
    }
});

// PUT /api/users/:id
router.put("/:id", authMiddleware_1.authenticate, rbacMiddleware_1.authorize("admin"), async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, email, role, is_active } = req.body;

        const dataUpdate = {};
        if (email) dataUpdate.email = email;
        if (role) dataUpdate.role = role.toLowerCase();
        if (is_active !== undefined) dataUpdate.is_active = is_active;

        if (full_name) {
            dataUpdate.pii = {
                upsert: {
                    create: { full_name },
                    update: { full_name }
                }
            };
        }

        const user = await database_1.prisma.user.update({
            where: { id },
            data: dataUpdate,
            include: { pii: true }
        });

        (0, response_1.sendSuccess)(res, {
            id: user.id,
            email: user.email,
            role: user.role,
            is_active: user.is_active,
            full_name: user.pii?.full_name || ""
        }, "User updated successfully.");
    } catch (err) {
        console.error(err);
        (0, response_1.sendError)(res, "Failed to update user", 500);
    }
});

// DELETE /api/users/:id
router.delete("/:id", authMiddleware_1.authenticate, rbacMiddleware_1.authorize("admin"), async (req, res) => {
    try {
        const { id } = req.params;

        // Perform cascade deletes programmatically
        await database_1.prisma.$transaction([
            database_1.prisma.response.deleteMany({ where: { user_id: id } }),
            database_1.prisma.assessmentSession.deleteMany({ where: { user_id: id } }),
            database_1.prisma.loginHistory.deleteMany({ where: { user_id: id } }),
            database_1.prisma.user.delete({ where: { id } })
        ]);

        (0, response_1.sendSuccess)(res, null, "User deleted successfully.");
    } catch (err) {
        console.error(err);
        (0, response_1.sendError)(res, "Failed to delete user", 500);
    }
});

exports.default = router;
