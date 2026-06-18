"use strict";

var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyOTPCode = exports.createAndSendOTP = void 0;

const crypto_1 = __importDefault(require("crypto"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const database_1 = require("../config/database");
const config_1 = require("../config/config");
const emailService_1 = require("./emailService");

const generateOTPCode = () => {
    return crypto_1.default.randomInt(100000, 999999).toString();
};

const createAndSendOTP = async (userId, email, name, purpose = 'VERIFY') => {
    // Invalidate any existing OTPs for this user and purpose
    await database_1.prisma.oTP.updateMany({
        where: { user_id: userId, purpose, used: false },
        data: { used: true },
    });

    const code = generateOTPCode();
    // Hash the code before storing
    const hashedCode = await bcryptjs_1.default.hash(code, 12);

    const expiresAt = new Date(Date.now() + config_1.config.otpExpiryMinutes * 60 * 1000);

    await database_1.prisma.oTP.create({
        data: {
            user_id: userId,
            code: hashedCode,
            purpose,
            expires_at: expiresAt,
            attempts: 0,
        },
    });

    console.log(`[DEVELOPMENT] Generated OTP for ${email} (${purpose}): ${code}`);

    if (purpose === 'RESET_PASSWORD') {
        await (0, emailService_1.sendPasswordResetEmail)(email, name, code);
    } else {
        await (0, emailService_1.sendOTPEmail)(email, name, code);
    }
};
exports.createAndSendOTP = createAndSendOTP;

const verifyOTPCode = async (userId, code, purpose = 'VERIFY', markAsUsed = true) => {
    const otp = await database_1.prisma.oTP.findFirst({
        where: {
            user_id: userId,
            purpose,
            used: false,
            expires_at: { gt: new Date() },
        },
    });

    if (!otp) return false;

    // Check if attempts exceeded
    if (otp.attempts >= 5) {
        if (markAsUsed) {
            await database_1.prisma.oTP.update({
                where: { id: otp.id },
                data: { used: true },
            });
        }
        return false;
    }

    const isMatch = await bcryptjs_1.default.compare(code, otp.code);

    if (!isMatch) {
        // Increment attempts
        const updatedOtp = await database_1.prisma.oTP.update({
            where: { id: otp.id },
            data: { attempts: otp.attempts + 1 },
        });

        // Invalidate if max attempts reached
        if (updatedOtp.attempts >= 5 && markAsUsed) {
            await database_1.prisma.oTP.update({
                where: { id: otp.id },
                data: { used: true },
            });
        }
        return false;
    }

    // Mark as used
    if (markAsUsed) {
        await database_1.prisma.oTP.update({
            where: { id: otp.id },
            data: { used: true },
        });
    }

    return true;
};
exports.verifyOTPCode = verifyOTPCode;