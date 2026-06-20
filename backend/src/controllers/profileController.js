"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfile = exports.getMyProfile = void 0;

const database_1 = require("../config/database");
const response_1 = require("../utils/response");
const auditService_1 = require("../services/auditService");
const validators = require("../validators");

// GET /api/profile/me
const getMyProfile = async (req, res) => {
    const userId = req.user.userId;
    const user = await database_1.prisma.user.findUnique({
        where: { id: userId },
        include: {
            pii: true,
            profile: true,
            verifications: { orderBy: { created_at: 'desc' }, take: 1 },
            consent_records: true,
        },
    });
    if (!user) {
        (0, response_1.sendError)(res, 'User not found', 404);
        return;
    }
    (0, response_1.sendSuccess)(res, {
        id: user.id,
        email: user.email,
        role: user.role,
        is_verified: user.is_verified,
        full_name: user.pii?.full_name,
        phone: user.pii?.phone,
        profile: user.profile,
        verification_status: user.verifications[0]?.status || 'PENDING',
        consents_accepted: user.consent_records.length > 0,
    });
};
exports.getMyProfile = getMyProfile;

// PUT /api/profile/me
const updateProfile = async (req, res) => {
    const userId = req.user.userId;
    const parsed = validators.profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }

    const { bio, skills, experience_years, linkedin_url, github_url, portfolio_url, cgpa, graduation_year } = parsed.data;

    const profile = await database_1.prisma.profile.update({
        where: { user_id: userId },
        data: {
            bio,
            skills: skills || [],
            experience_years,
            linkedin_url,
            github_url,
            portfolio_url,
            cgpa,
            graduation_year
        },
    });

    // Write audit log
    await (0, auditService_1.logAudit)({
        userId,
        action: 'PROFILE_UPDATED',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
    });

    (0, response_1.sendSuccess)(res, profile, 'Profile updated successfully.');
};
exports.updateProfile = updateProfile;

const getUserProfile = async (req, res) => {
    const userId = req.user.userId;
    const user = await database_1.prisma.user.findUnique({
        where: { id: userId },
        include: {
            pii: true,
            login_histories: {
                orderBy: { login_time: 'desc' },
                take: 1
            }
        }
    });

    if (!user) {
        (0, response_1.sendError)(res, 'User not found', 404);
        return;
    }

    (0, response_1.sendSuccess)(res, {
        name: user.pii?.full_name || user.email.split('@')[0],
        email: user.email,
        role: user.role,
        last_login_time: user.login_histories[0]?.login_time || user.created_at,
        account_status: user.is_active ? "Active" : "Inactive"
    }, "User profile retrieved successfully.");
};
exports.getUserProfile = getUserProfile;