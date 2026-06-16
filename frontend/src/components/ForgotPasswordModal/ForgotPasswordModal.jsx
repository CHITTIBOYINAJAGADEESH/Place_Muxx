import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { forgotPassword, resetPassword } from "../../services/authService";
import { verifyOtp } from "../../services/authService";

const OTP_EXPIRY = 300; // 5 minutes in seconds

const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(OTP_EXPIRY);

  // Reset on open
  useEffect(() => {
    if (isOpen) {
      setStep("email");
      setEmail("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }, [isOpen]);

  // Countdown timer
  useEffect(() => {
    if (step !== "otp") return;
    setCountdown(OTP_EXPIRY);
    const interval = setInterval(
      () => setCountdown((p) => (p <= 1 ? 0 : p - 1)),
      1000,
    );
    return () => clearInterval(interval);
  }, [step]);

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const formatTime = (s) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }
    setIsLoading(true);
    try {
      await forgotPassword(email);
      toast.success("OTP sent to your email");
      setStep("otp");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to send OTP. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Please enter the 6-digit OTP");
      return;
    }
    setIsLoading(true);
    try {
      await verifyOtp(email, otp, "RESET_PASSWORD");
      toast.success("OTP verified!");
      setStep("newPassword");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setIsLoading(true);
    try {
      await resetPassword(email, otp, newPassword);
      setStep("success");
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          "Failed to reset password. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsLoading(true);
    try {
      await forgotPassword(email);
      setCountdown(OTP_EXPIRY);
      toast.success("New OTP sent to your email");
    } catch {
      toast.error("Failed to resend OTP");
    } finally {
      setIsLoading(false);
    }
  };

  const stepLabels = {
    email: "Forgot Password",
    otp: "Verify OTP",
    newPassword: "Set New Password",
    success: "Password Reset",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(8px)",
          }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 25 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800">
                  {stepLabels[step]}
                </h3>
                <div className="flex gap-2 mt-2">
                  {["email", "otp", "newPassword"].map((s, i) => (
                    <div
                      key={s}
                      className="h-1 rounded-full transition-all duration-500"
                      style={{
                        width: "32px",
                        backgroundColor:
                          ["email", "otp", "newPassword"].indexOf(step) >= i
                            ? "#2563eb"
                            : "#e2e8f0",
                      }}
                    />
                  ))}
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-8">
              {/* Step 1: Email */}
              {step === "email" && (
                <form onSubmit={handleSendOtp} className="space-y-5">
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                      <Mail className="w-7 h-7 text-blue-600" />
                    </div>
                    <p className="text-sm text-slate-500">
                      Enter your registered email and we'll send you a 6-digit
                      OTP to reset your password.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Email Address
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        <Mail className="w-5 h-5" />
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                        required
                        autoFocus
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                    style={{
                      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                      boxShadow: "0 4px 20px rgba(37,99,235,0.3)",
                    }}
                  >
                    {isLoading ? (
                      "Sending OTP..."
                    ) : (
                      <>
                        Send OTP <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Step 2: OTP */}
              {step === "otp" && (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                      <AlertCircle className="w-7 h-7 text-blue-600" />
                    </div>
                    <p className="text-sm text-slate-500">
                      Enter the 6-digit code sent to{" "}
                      <strong className="text-slate-700">{email}</strong>
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      OTP Code
                    </label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      className="w-full px-4 py-3 text-center text-2xl tracking-[0.5em] font-bold bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none transition-all text-slate-800"
                      autoFocus
                    />
                  </div>

                  <div className="text-center text-xs text-slate-500">
                    {countdown > 0 ? (
                      <span>
                        OTP expires in{" "}
                        <strong
                          className={
                            countdown < 60 ? "text-red-500" : "text-blue-600"
                          }
                        >
                          {formatTime(countdown)}
                        </strong>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={isLoading}
                        className="text-blue-600 font-semibold hover:underline cursor-pointer"
                      >
                        Resend OTP
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading || otp.length !== 6}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                    style={{
                      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                      boxShadow: "0 4px 20px rgba(37,99,235,0.3)",
                    }}
                  >
                    {isLoading ? (
                      "Verifying..."
                    ) : (
                      <>
                        Verify OTP <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Step 3: New Password */}
              {step === "newPassword" && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
                      <Lock className="w-7 h-7 text-blue-600" />
                    </div>
                    <p className="text-sm text-slate-500">
                      Create a strong new password for your account.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      New Password
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        <Lock className="w-5 h-5" />
                      </span>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password"
                        className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                        required
                        autoFocus
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        <Lock className="w-5 h-5" />
                      </span>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm password"
                        className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                        required
                      />
                    </div>
                    {confirmPassword && newPassword !== confirmPassword && (
                      <p className="text-xs text-red-500">
                        Passwords do not match
                      </p>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading || newPassword !== confirmPassword}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                    style={{
                      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                      boxShadow: "0 4px 20px rgba(37,99,235,0.3)",
                    }}
                  >
                    {isLoading ? (
                      "Resetting..."
                    ) : (
                      <>
                        Reset Password <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* Step 4: Success */}
              {step === "success" && (
                <div className="text-center space-y-5 py-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
                    style={{
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      boxShadow: "0 8px 32px rgba(16,185,129,0.35)",
                    }}
                  >
                    <CheckCircle className="w-10 h-10 text-white" />
                  </motion.div>
                  <div>
                    <h4 className="text-xl font-bold text-slate-800">
                      Password Reset!
                    </h4>
                    <p className="text-sm text-slate-500 mt-1">
                      Your password has been updated successfully. You can now
                      log in.
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-full py-3.5 rounded-xl text-white font-bold text-sm transition-all cursor-pointer"
                    style={{
                      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                    }}
                  >
                    Back to Login
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ForgotPasswordModal;
