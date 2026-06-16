"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPasswordResetEmail = exports.sendOTPEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = require("../config/config");
const transporter = nodemailer_1.default.createTransport({
    service: 'gmail',
    auth: {
        user: config_1.config.email.user,
        pass: config_1.config.email.pass,
    },
});
const sendOTPEmail = async (to, name, otp) => {
    const mailOptions = {
        from: `"PlaceMux Platform" <${config_1.config.email.user}>`,
        to,
        subject: 'Your PlaceMux Verification OTP',
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; margin: 0; padding: 0; }
          .container { max-width: 520px; margin: 40px auto; background: #ffffff; border-radius: 12px; border: 1px solid #E2E8F0; overflow: hidden; }
          .header { background: #5B8DEF; padding: 32px; text-align: center; }
          .header h1 { color: #fff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px; }
          .header p { color: rgba(255,255,255,0.85); margin: 6px 0 0; font-size: 14px; }
          .body { padding: 36px 40px; }
          .greeting { color: #1E293B; font-size: 16px; margin-bottom: 16px; }
          .otp-box { background: #F8FAFC; border: 2px dashed #5B8DEF; border-radius: 10px; text-align: center; padding: 24px; margin: 24px 0; }
          .otp-label { color: #64748B; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
          .otp-code { font-size: 42px; font-weight: 700; color: #5B8DEF; letter-spacing: 10px; }
          .expiry { color: #64748B; font-size: 13px; text-align: center; margin-top: 4px; }
          .note { background: #FFF9EC; border-left: 3px solid #F59E0B; padding: 12px 16px; border-radius: 6px; color: #92400E; font-size: 13px; margin-top: 20px; }
          .footer { text-align: center; padding: 20px; border-top: 1px solid #E2E8F0; color: #94A3B8; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>PlaceMux</h1>
            <p>Enterprise Placement & Assessment Platform</p>
          </div>
          <div class="body">
            <p class="greeting">Hello <strong>${name}</strong>,</p>
            <p style="color:#64748B;font-size:15px;">Use the OTP below to verify your account. This code is valid for <strong>${config_1.config.otpExpiryMinutes} minutes</strong>.</p>
            <div class="otp-box">
              <div class="otp-label">Your Verification Code</div>
              <div class="otp-code">${otp}</div>
              <div class="expiry">Expires in ${config_1.config.otpExpiryMinutes} minutes</div>
            </div>
            <div class="note">⚠️ Never share this OTP with anyone. PlaceMux will never ask for your OTP.</div>
          </div>
          <div class="footer">© ${new Date().getFullYear()} PlaceMux Platform. All rights reserved.</div>
        </div>
      </body>
      </html>
    `,
    };
    await transporter.sendMail(mailOptions);
};
exports.sendOTPEmail = sendOTPEmail;
const sendPasswordResetEmail = async (to, name, otp) => {
    const mailOptions = {
        from: `"PlaceMux Platform" <${config_1.config.email.user}>`,
        to,
        subject: 'PlaceMux — Password Reset OTP',
        html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #F8FAFC; margin: 0; padding: 0; }
          .container { max-width: 520px; margin: 40px auto; background: #fff; border-radius: 12px; border: 1px solid #E2E8F0; overflow: hidden; }
          .header { background: #DC2626; padding: 32px; text-align: center; }
          .header h1 { color: #fff; margin: 0; font-size: 24px; font-weight: 700; }
          .header p { color: rgba(255,255,255,0.85); margin: 6px 0 0; font-size: 14px; }
          .body { padding: 36px 40px; }
          .otp-box { background: #FEF2F2; border: 2px dashed #DC2626; border-radius: 10px; text-align: center; padding: 24px; margin: 24px 0; }
          .otp-label { color: #64748B; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; }
          .otp-code { font-size: 42px; font-weight: 700; color: #DC2626; letter-spacing: 10px; }
          .expiry { color: #64748B; font-size: 13px; margin-top: 4px; }
          .note { background: #FFF9EC; border-left: 3px solid #F59E0B; padding: 12px 16px; border-radius: 6px; color: #92400E; font-size: 13px; margin-top: 20px; }
          .footer { text-align: center; padding: 20px; border-top: 1px solid #E2E8F0; color: #94A3B8; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header"><h1>PlaceMux</h1><p>Password Reset Request</p></div>
          <div class="body">
            <p style="color:#1E293B;font-size:16px;">Hello <strong>${name}</strong>,</p>
            <p style="color:#64748B;font-size:15px;">We received a request to reset your PlaceMux password. Use the code below. Valid for <strong>${config_1.config.otpExpiryMinutes} minutes</strong>.</p>
            <div class="otp-box">
              <div class="otp-label">Password Reset Code</div>
              <div class="otp-code">${otp}</div>
              <div class="expiry">Expires in ${config_1.config.otpExpiryMinutes} minutes</div>
            </div>
            <div class="note">⚠️ If you did not request this, ignore this email. Your account remains secure.</div>
          </div>
          <div class="footer">© ${new Date().getFullYear()} PlaceMux Platform. All rights reserved.</div>
        </div>
      </body>
      </html>
    `,
    };
    await transporter.sendMail(mailOptions);
};
exports.sendPasswordResetEmail = sendPasswordResetEmail;
//# sourceMappingURL=emailService.js.map