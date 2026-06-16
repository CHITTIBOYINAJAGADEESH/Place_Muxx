"use strict";

var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const passport_1 = __importDefault(require("passport"));
require("../config/passport"); // initialize strategy
const authController_1 = require("../controllers/authController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rateLimiters = require("../security/rateLimiters");

const router = (0, express_1.Router)();

// ─── Rate Limiters ───────────────────────────────────────────────────────────
const { authLimiter, otpLimiter } = rateLimiters;

// ─── Public auth routes ───────────────────────────────────────────────────────
router.post('/register', authLimiter, authController_1.register);
router.post('/register/student', authLimiter, authController_1.registerStudent);
router.post('/register/instructor', authLimiter, authController_1.registerInstructor);
router.post('/register/college', authLimiter, authController_1.registerCollege);
router.post('/register/admin', authLimiter, authController_1.registerAdmin);
router.post('/register/company', authLimiter, authController_1.registerCompany);
router.post('/login', authLimiter, authController_1.login);

router.post('/verify-otp', otpLimiter, authController_1.verifyOTP);
router.post('/send-otp', otpLimiter, authController_1.sendOtp);
router.post('/refresh', authLimiter, authController_1.refreshToken);
router.post('/forgot-password', otpLimiter, authController_1.forgotPassword);
router.post('/reset-password', otpLimiter, authController_1.resetPassword);

// ─── Google OAuth ─────────────────────────────────────────────────────────────
router.get('/google', passport_1.default.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback', passport_1.default.authenticate('google', { failureRedirect: '/api/auth/google/failed', session: false }), authController_1.googleCallback);
router.get('/google/failed', (_req, res) => {
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/?error=google_auth_failed`);
});

// ─── Protected routes ─────────────────────────────────────────────────────────
router.post('/logout', authMiddleware_1.authenticate, authController_1.logout);
router.post('/consent', authMiddleware_1.authenticate, authController_1.recordConsent);

exports.default = router;