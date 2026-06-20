"use strict";

var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.googleCallback = exports.registerAdmin = exports.registerCompany = exports.registerInstructor = exports.registerCollege = exports.registerStudent = exports.sendOtp = exports.resetPassword = exports.forgotPassword = exports.recordConsent = exports.logout = exports.refreshToken = exports.verifyOTP = exports.login = exports.register = void 0;

const bcryptjs_1 = __importDefault(require("bcryptjs"));
const uuid_1 = require("uuid");
const database_1 = require("../config/database");
const config_1 = require("../config/config");
const jwtService_1 = require("../services/jwtService");
const otpService_1 = require("../services/otpService");
const auditService_1 = require("../services/auditService");
const response_1 = require("../utils/response");
const validators = require("../validators");

// Helper to set refresh token cookie
const setRefreshTokenCookie = (res, token) => {
    res.cookie('refresh_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/api/auth',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
};

// Helper to clear refresh token cookie
const clearRefreshTokenCookie = (res) => {
    res.clearCookie('refresh_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        path: '/api/auth'
    });
};

// ─── Register ─────────────────────────────────────────────────────────────────
const register = async (req, res) => {
    const parsed = validators.registerSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    const { full_name, email, phone, password, role } = parsed.data;
    const emailNormalized = email.toLowerCase();
    const existing = await database_1.prisma.user.findUnique({ where: { email: emailNormalized } });
    if (existing) {
        (0, response_1.sendError)(res, 'Email already registered', 409);
        return;
    }
    const password_hash = await bcryptjs_1.default.hash(password, 12);
    const user = await database_1.prisma.user.create({
        data: {
            email: emailNormalized,
            password_hash,
            role: role,
            pii: {
                create: { full_name, phone },
            },
            profile: { create: {} },
            verifications: {
                create: { status: 'PENDING' },
            },
        },
        include: { pii: true },
    });
    await (0, otpService_1.createAndSendOTP)(user.id, emailNormalized, full_name, 'VERIFY');
    await (0, auditService_1.logAudit)({
        userId: user.id,
        action: 'USER_REGISTERED',
        metadata: { email, role },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
    });
    await (0, auditService_1.logAudit)({
        userId: user.id,
        action: 'OTP_SENT',
        metadata: { purpose: 'VERIFY' },
        ipAddress: req.ip,
    });
    (0, response_1.sendCreated)(res, { email: user.email, role: user.role }, 'Registration successful. OTP sent to your email.');
};
exports.register = register;

// ─── Login ────────────────────────────────────────────────────────────────────
const login = async (req, res) => {
    const parsed = validators.loginSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    const { email, password, college_id, department_id } = parsed.data;
    const emailNormalized = email.toLowerCase();
    const user = await database_1.prisma.user.findUnique({
        where: { email: emailNormalized },
        include: { pii: true },
    });
    if (!user || !user.is_active) {
        (0, response_1.sendError)(res, 'Invalid credentials', 401);
        return;
    }
    const passwordMatch = await bcryptjs_1.default.compare(password, user.password_hash);
    if (!passwordMatch) {
        (0, response_1.sendError)(res, 'Invalid credentials', 401);
        return;
    }
    if (!user.is_verified) {
        (0, response_1.sendError)(res, 'Please verify your email first', 403);
        return;
    }

    // Dynamic College and Department selection link for student users
    if (user.role === 'student' && (college_id || department_id)) {
        if (college_id) {
            await database_1.prisma.profile.upsert({
                where: { user_id: user.id },
                update: { college_id },
                create: { user_id: user.id, college_id }
            });
        }
        if (department_id) {
            const studentIdCode = 'STU-' + user.id.slice(0, 6).toUpperCase();
            await database_1.prisma.student.upsert({
                where: { email: user.email },
                update: {
                    department_id,
                    college_id: college_id || undefined,
                    name: user.pii?.full_name || user.email.split('@')[0],
                    phone: user.pii?.phone
                },
                create: {
                    student_id: studentIdCode,
                    email: user.email,
                    name: user.pii?.full_name || user.email.split('@')[0],
                    phone: user.pii?.phone,
                    department_id,
                    college_id: college_id || null,
                    status: 'Active',
                    user_id: user.id
                }
            });
        }
    }

    const sessionId = (0, uuid_1.v4)();
    const refreshToken = (0, jwtService_1.generateRefreshToken)({ userId: user.id, sessionId });
    const accessToken = (0, jwtService_1.generateAccessToken)({
        userId: user.id,
        email: user.email,
        role: user.role,
    });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    await database_1.prisma.session.create({
        data: {
            id: sessionId,
            user_id: user.id,
            refresh_token: refreshToken,
            device: req.headers['user-agent'] || 'unknown',
            ip_address: req.ip,
            expires_at: expiresAt,
        },
    });

    // Set HTTP-only Cookie
    setRefreshTokenCookie(res, refreshToken);

    // Create LoginHistory entry
    try {
        await database_1.prisma.loginHistory.create({
            data: {
                user_id: user.id,
                ip_address: req.ip,
                user_agent: req.headers['user-agent'] || 'unknown',
            }
        });
    } catch (e) {
        console.error('Failed to create LoginHistory entry:', e);
    }

    await (0, auditService_1.logAudit)({ userId: user.id, action: 'LOGIN', ipAddress: req.ip });

    (0, response_1.sendSuccess)(res, {
        access_token: accessToken,
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
            full_name: user.pii?.full_name,
            is_verified: true,
        },
    }, 'Login successful.');
};
exports.login = login;

// ─── Verify OTP ───────────────────────────────────────────────────────────────
const verifyOTP = async (req, res) => {
    const parsed = validators.verifyOTPSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    const { email, otp, purpose } = parsed.data;
    const emailNormalized = email.toLowerCase();
    const user = await database_1.prisma.user.findUnique({
        where: { email: emailNormalized },
        include: { pii: true },
    });
    if (!user) {
        (0, response_1.sendError)(res, 'User not found', 404);
        return;
    }
    const markAsUsed = purpose !== 'RESET_PASSWORD';
    const isValid = await (0, otpService_1.verifyOTPCode)(user.id, otp, purpose, markAsUsed);
    if (!isValid) {
        (0, response_1.sendError)(res, 'Invalid or expired OTP', 400);
        return;
    }
    
    // Mark user as verified on first OTP verification
    if (!user.is_verified) {
        await database_1.prisma.user.update({
            where: { id: user.id },
            data: { is_verified: true },
        });
    }

    // Create session
    const sessionId = (0, uuid_1.v4)();
    const refreshToken = (0, jwtService_1.generateRefreshToken)({ userId: user.id, sessionId });
    const accessToken = (0, jwtService_1.generateAccessToken)({
        userId: user.id,
        email: user.email,
        role: user.role,
    });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    
    await database_1.prisma.session.create({
        data: {
            id: sessionId,
            user_id: user.id,
            refresh_token: refreshToken,
            device: req.headers['user-agent'] || 'unknown',
            ip_address: req.ip,
            expires_at: expiresAt,
        },
    });

    // Set HTTP-only Cookie
    setRefreshTokenCookie(res, refreshToken);

    await (0, auditService_1.logAudit)({
        userId: user.id,
        action: 'OTP_VERIFIED',
        metadata: { purpose },
        ipAddress: req.ip,
    });

    if (purpose === 'LOGIN') {
        await (0, auditService_1.logAudit)({ userId: user.id, action: 'LOGIN', ipAddress: req.ip });
    }

    (0, response_1.sendSuccess)(res, {
        access_token: accessToken,
        user: {
            id: user.id,
            email: user.email,
            role: user.role,
            full_name: user.pii?.full_name,
            is_verified: true,
        },
    }, 'OTP verified successfully.');
};
exports.verifyOTP = verifyOTP;

// ─── Refresh Token ────────────────────────────────────────────────────────────
const refreshToken = async (req, res) => {
    // Read from cookie first, fallback to body
    const refresh_token = req.cookies?.refresh_token || req.body?.refresh_token;
    if (!refresh_token) {
        (0, response_1.sendError)(res, 'Refresh token required', 400);
        return;
    }
    try {
        const payload = (0, jwtService_1.verifyRefreshToken)(refresh_token);
        const session = await database_1.prisma.session.findUnique({
            where: { refresh_token },
            include: { user: true },
        });
        if (!session || session.expires_at < new Date()) {
            (0, response_1.sendError)(res, 'Session expired or invalid', 401);
            return;
        }

        // Token Rotation: Generate new tokens
        const newRefreshToken = (0, jwtService_1.generateRefreshToken)({
            userId: payload.userId,
            sessionId: session.id,
        });
        const newAccessToken = (0, jwtService_1.generateAccessToken)({
            userId: session.user.id,
            email: session.user.email,
            role: session.user.role,
        });

        // Update session in DB
        await database_1.prisma.session.update({
            where: { id: session.id },
            data: {
                refresh_token: newRefreshToken,
                expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });

        // Set the rotated cookie
        setRefreshTokenCookie(res, newRefreshToken);

        await (0, auditService_1.logAudit)({ userId: payload.userId, action: 'TOKEN_REFRESHED', ipAddress: req.ip });
        
        (0, response_1.sendSuccess)(res, { access_token: newAccessToken }, 'Token refreshed.');
    } catch {
        (0, response_1.sendError)(res, 'Invalid refresh token', 401);
    }
};
exports.refreshToken = refreshToken;

// ─── Logout ───────────────────────────────────────────────────────────────────
const logout = async (req, res) => {
    const refresh_token = req.cookies?.refresh_token || req.body?.refresh_token;
    if (refresh_token) {
        await database_1.prisma.session.deleteMany({ where: { refresh_token } });
    }
    // Clear cookie
    clearRefreshTokenCookie(res);

    if (req.user?.userId) {
        await (0, auditService_1.logAudit)({ userId: req.user.userId, action: 'LOGOUT', ipAddress: req.ip });
    }
    (0, response_1.sendSuccess)(res, null, 'Logged out successfully.');
};
exports.logout = logout;

// ─── Record Consent ───────────────────────────────────────────────────────────
const recordConsent = async (req, res) => {
    const parsed = validators.consentSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    const userId = req.user.userId;
    const { consents } = parsed.data;
    await database_1.prisma.consentRecord.createMany({
        data: consents.map((c) => ({
            user_id: userId,
            consent_type: c.consent_type,
            accepted: c.accepted,
            ip_address: req.ip,
            user_agent: req.headers['user-agent'],
        })),
    });
    await (0, auditService_1.logAudit)({ userId, action: 'CONSENT_ACCEPTED', metadata: { consents }, ipAddress: req.ip });
    (0, response_1.sendCreated)(res, null, 'Consent recorded successfully.');
};
exports.recordConsent = recordConsent;

// ─── Forgot Password ──────────────────────────────────────────────────────────
const forgotPassword = async (req, res) => {
    const parsed = validators.forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    const { email } = parsed.data;
    const emailNormalized = email.toLowerCase();
    const user = await database_1.prisma.user.findUnique({ where: { email: emailNormalized }, include: { pii: true } });
    // Always respond success to prevent email enumeration
    if (!user) {
        (0, response_1.sendSuccess)(res, null, 'If that email is registered, a reset OTP has been sent.');
        return;
    }
    await (0, otpService_1.createAndSendOTP)(user.id, emailNormalized, user.pii?.full_name || 'User', 'RESET_PASSWORD');
    await (0, auditService_1.logAudit)({ userId: user.id, action: 'PASSWORD_RESET_REQUESTED', ipAddress: req.ip });
    (0, response_1.sendSuccess)(res, null, 'Password reset OTP sent to your email.');
};
exports.forgotPassword = forgotPassword;

// ─── Reset Password ───────────────────────────────────────────────────────────
const resetPassword = async (req, res) => {
    const parsed = validators.resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    const { email, otp, new_password } = parsed.data;
    const emailNormalized = email.toLowerCase();
    const user = await database_1.prisma.user.findUnique({ where: { email: emailNormalized } });
    if (!user) {
        (0, response_1.sendError)(res, 'User not found', 404);
        return;
    }
    const isValid = await (0, otpService_1.verifyOTPCode)(user.id, otp, 'RESET_PASSWORD', true);
    if (!isValid) {
        (0, response_1.sendError)(res, 'Invalid or expired OTP', 400);
        return;
    }
    const password_hash = await bcryptjs_1.default.hash(new_password, 12);
    await database_1.prisma.user.update({ where: { id: user.id }, data: { password_hash } });
    
    // Invalidate all sessions
    await database_1.prisma.session.deleteMany({ where: { user_id: user.id } });
    await (0, auditService_1.logAudit)({ userId: user.id, action: 'PASSWORD_RESET', ipAddress: req.ip });
    (0, response_1.sendSuccess)(res, null, 'Password reset successfully. Please login.');
};
exports.resetPassword = resetPassword;

// ─── Send OTP (standalone) ────────────────────────────────────────────────────
const sendOtp = async (req, res) => {
    const { email } = req.body;
    if (!email) {
        (0, response_1.sendError)(res, 'Email is required', 400);
        return;
    }
    const emailNormalized = email.toLowerCase();
    const user = await database_1.prisma.user.findUnique({ where: { email: emailNormalized }, include: { pii: true } });
    if (!user) {
        (0, response_1.sendError)(res, 'No account found with this email', 404);
        return;
    }
    await (0, otpService_1.createAndSendOTP)(user.id, emailNormalized, user.pii?.full_name || 'User', 'VERIFY');
    await (0, auditService_1.logAudit)({ userId: user.id, action: 'OTP_SENT', metadata: { purpose: 'VERIFY' }, ipAddress: req.ip });
    (0, response_1.sendSuccess)(res, { email: emailNormalized }, 'OTP sent to your email.');
};
exports.sendOtp = sendOtp;

// ─── Role-Specific Register Wrappers ─────────────────────────────────────────
const registerWithRole = (role) => async (req, res) => {
    const parsed = validators.registerSchema.safeParse({ ...req.body, role });
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    const { full_name, email, phone, password } = parsed.data;
    const emailNormalized = email.toLowerCase();
    const existing = await database_1.prisma.user.findUnique({ where: { email: emailNormalized } });
    if (existing) {
        (0, response_1.sendError)(res, 'Email already registered', 409);
        return;
    }
    const password_hash = await bcryptjs_1.default.hash(password, 12);
    const user = await database_1.prisma.user.create({
        data: {
            email: emailNormalized,
            password_hash,
            role,
            pii: { create: { full_name, phone } },
            profile: { create: {} },
            verifications: { create: { status: 'PENDING' } },
        },
        include: { pii: true },
    });
    await (0, otpService_1.createAndSendOTP)(user.id, email, full_name, 'VERIFY');
    await (0, auditService_1.logAudit)({ userId: user.id, action: 'USER_REGISTERED', metadata: { email, role }, ipAddress: req.ip });
    await (0, auditService_1.logAudit)({ userId: user.id, action: 'OTP_SENT', metadata: { purpose: 'VERIFY' }, ipAddress: req.ip });
    (0, response_1.sendCreated)(res, { email: user.email, role: user.role }, 'Registration successful. OTP sent to your email.');
};
exports.registerStudent = registerWithRole('student');
exports.registerInstructor = registerWithRole('instructor');
exports.registerCollege = exports.registerInstructor;
exports.registerAdmin = registerWithRole('admin');
exports.registerCompany = exports.registerAdmin;

// ─── Google OAuth Callback ────────────────────────────────────────────────────
const googleCallback = async (req, res) => {
    try {
        const googleUser = req.user;
        if (!googleUser) {
            res.redirect(`${config_1.config.frontendUrl}/?error=google_auth_failed`);
            return;
        }
        let user = await database_1.prisma.user.findUnique({ where: { email: googleUser.email }, include: { pii: true } });
        if (!user) {
            user = await database_1.prisma.user.create({
                data: {
                    email: googleUser.email,
                    password_hash: '',
                    google_id: googleUser.googleId,
                    role: 'student',
                    is_verified: true,
                    is_active: true,
                    pii: { create: { full_name: googleUser.displayName } },
                    profile: { create: {} },
                    verifications: { create: { status: 'PENDING' } },
                },
                include: { pii: true },
            });
            await (0, auditService_1.logAudit)({ userId: user.id, action: 'USER_REGISTERED', metadata: { via: 'google' }, ipAddress: req.ip });
        } else if (!user.google_id) {
            await database_1.prisma.user.update({ where: { id: user.id }, data: { google_id: googleUser.googleId, is_verified: true } });
        }
        
        const sessionId = (0, uuid_1.v4)();
        const refreshToken = (0, jwtService_1.generateRefreshToken)({ userId: user.id, sessionId });
        const accessToken = (0, jwtService_1.generateAccessToken)({ userId: user.id, email: user.email, role: user.role });
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        
        await database_1.prisma.session.create({
            data: { id: sessionId, user_id: user.id, refresh_token: refreshToken, device: req.headers['user-agent'] || 'unknown', ip_address: req.ip, expires_at: expiresAt },
        });

        // Set HTTP-only cookie
        setRefreshTokenCookie(res, refreshToken);

        await (0, auditService_1.logAudit)({ userId: user.id, action: 'GOOGLE_LOGIN', ipAddress: req.ip });
        
        const params = new URLSearchParams({
            access_token: accessToken,
            role: user.role,
            full_name: user.pii?.full_name || googleUser.displayName,
        });
        res.redirect(`${config_1.config.frontendUrl}/auth/callback?${params.toString()}`);
    } catch (err) {
        console.error('Google callback error:', err);
        res.redirect(`${config_1.config.frontendUrl}/?error=google_auth_failed`);
    }
};
exports.googleCallback = googleCallback;