"use strict";

var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.otpLimiter = exports.authLimiter = exports.generalLimiter = void 0;

const express_rate_limit_1 = __importDefault(require("express-rate-limit"));

const isDev = process.env.NODE_ENV !== "production";

// General APIs rate limiter: 100 requests per 15 minutes (or 100000 in dev)
exports.generalLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: isDev ? 100000 : 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { 
        success: false, 
        message: 'Too many requests from this IP. Please try again after 15 minutes.' 
    },
});

// Auth APIs rate limiter: 5 requests per 1 minute window (or 10000 in dev)
exports.authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000, // 1 minute
    max: isDev ? 10000 : 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { 
        success: false, 
        message: 'Too many login or registration attempts. Please try again after a minute.' 
    },
});

// OTP APIs rate limiter: 3 requests per 1 minute window (or 10000 in dev)
exports.otpLimiter = (0, express_rate_limit_1.default)({
    windowMs: 60 * 1000, // 1 minute
    max: isDev ? 10000 : 3,
    standardHeaders: true,
    legacyHeaders: false,
    message: { 
        success: false, 
        message: 'Too many OTP attempts or requests. Please try again after a minute.' 
    },
});
