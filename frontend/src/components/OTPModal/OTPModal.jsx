import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, CheckCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { sendOtp, verifyOtp } from "../../services/authService";

const OTP_EXPIRY = 300; // 5 minutes
const MAX_RETRIES = 3;

const OTPModal = ({
  isOpen,
  onClose,
  email,
  role,
  onVerifySuccess,
  theme = "blue",
}) => {
  const [otp, setOtp] = useState(new Array(6).fill(""));
  const [countdown, setCountdown] = useState(OTP_EXPIRY);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [retries, setRetries] = useState(0);
  const [verified, setVerified] = useState(false);
  const inputsRef = useRef([]);

  const accentColor = theme === "purple" ? "#7c3aed" : "#2563eb";
  const accentLight = theme === "purple" ? "#f5f3ff" : "#eff6ff";

  // Reset state on open
  useEffect(() => {
    if (isOpen) {
      setOtp(new Array(6).fill(""));
      setCountdown(OTP_EXPIRY);
      setRetries(0);
      setVerified(false);
    }
  }, [isOpen]);

  // Countdown
  useEffect(() => {
    if (!isOpen || countdown === 0) return;
    const timer = setInterval(() => setCountdown((p) => p - 1), 1000);
    return () => clearInterval(timer);
  }, [isOpen, countdown]);

  // Scroll lock
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // ESC key
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  if (!isOpen) return null;

  const formatTime = (s) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const maskedEmail = email.replace(/(.{3})(.*)(@.*)/, "$1***$3");

  const handleChange = (index, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[index] = val.slice(-1);
    setOtp(next);
    if (val && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0)
      inputsRef.current[index - 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    const next = [...otp];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    inputsRef.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otpValue = otp.join("");
    if (otpValue.length < 6) {
      toast.error("Please enter all 6 digits");
      return;
    }
    if (retries >= MAX_RETRIES) {
      toast.error("Maximum retry limit reached. Please close and start over.");
      return;
    }

    setIsVerifying(true);
    try {
      const data = await verifyOtp(email, otpValue, "VERIFY");
      setVerified(true);
      toast.success("Email verified successfully!");
      setTimeout(() => {
        setIsVerifying(false);
        onVerifySuccess(data);
      }, 1200);
    } catch (err) {
      const newRetries = retries + 1;
      setRetries(newRetries);
      const remaining = MAX_RETRIES - newRetries;
      if (remaining > 0) {
        toast.error(
          `Invalid OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
        );
      } else {
        toast.error("Maximum retries reached. Please close and try again.");
      }
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || isResending) return;
    setIsResending(true);
    try {
      await sendOtp(email, role);
      setOtp(new Array(6).fill(""));
      setCountdown(OTP_EXPIRY);
      setRetries(0);
      toast.success("New OTP sent to your email");
    } catch {
      toast.error("Failed to resend OTP. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            background: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(8px)",
          }}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.88, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              className="px-8 pt-8 pb-6 text-center relative"
              style={{
                background: `linear-gradient(135deg, ${accentLight}, white)`,
              }}
            >
              <button
                onClick={onClose}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {verified ? (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{
                    background: "linear-gradient(135deg, #10b981, #059669)",
                    boxShadow: "0 8px 24px rgba(16,185,129,0.35)",
                  }}
                >
                  <CheckCircle className="w-8 h-8 text-white" />
                </motion.div>
              ) : (
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}, ${accentColor}dd)`,
                    boxShadow: `0 8px 24px ${accentColor}33`,
                  }}
                >
                  <Shield className="w-8 h-8 text-white" />
                </div>
              )}

              <h3 className="text-xl font-bold text-slate-800">
                {verified ? "Verified!" : "Email Verification"}
              </h3>
              <p className="text-sm text-slate-500 mt-1.5">
                {verified ? (
                  "Your email has been verified. Completing registration..."
                ) : (
                  <>
                    Enter the 6-digit code sent to{" "}
                    <strong className="text-slate-700">{maskedEmail}</strong>
                  </>
                )}
              </p>
            </div>

            {/* Body */}
            {!verified && (
              <form
                onSubmit={handleVerify}
                className="px-8 pb-8 pt-4 space-y-5"
              >
                {/* Timer */}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {countdown > 0 ? (
                      <>
                        Expires in{" "}
                        <strong
                          className={
                            countdown < 60 ? "text-red-500" : "text-slate-700"
                          }
                        >
                          {formatTime(countdown)}
                        </strong>
                      </>
                    ) : (
                      <span className="text-red-500 font-semibold">
                        OTP Expired
                      </span>
                    )}
                  </span>
                  {retries > 0 && (
                    <span className="text-xs text-amber-600 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {MAX_RETRIES - retries} attempt
                      {MAX_RETRIES - retries === 1 ? "" : "s"} left
                    </span>
                  )}
                </div>

                {/* OTP Inputs */}
                <div className="flex justify-between gap-2">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputsRef.current[i] = el;
                      }}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      onPaste={handlePaste}
                      inputMode="numeric"
                      disabled={retries >= MAX_RETRIES || countdown === 0}
                      className="w-12 h-14 text-center text-xl font-bold rounded-xl bg-slate-50 border outline-none transition-all disabled:opacity-40"
                      style={{
                        borderColor: digit ? accentColor : "#e2e8f0",
                        backgroundColor: digit ? `${accentColor}0d` : "#f8fafc",
                        boxShadow: digit
                          ? `0 0 0 3px ${accentColor}20`
                          : undefined,
                      }}
                      autoFocus={i === 0}
                    />
                  ))}
                </div>

                {/* Resend */}
                <div className="text-center text-xs text-slate-500">
                  Didn't receive the code?{" "}
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={
                      countdown > 0 || isResending || retries >= MAX_RETRIES
                    }
                    className="font-semibold hover:underline disabled:opacity-50 cursor-pointer"
                    style={{ color: accentColor }}
                  >
                    {isResending
                      ? "Resending..."
                      : countdown > 0
                        ? `Resend in ${formatTime(countdown)}`
                        : "Resend Code"}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={
                    isVerifying || retries >= MAX_RETRIES || countdown === 0
                  }
                  className="w-full py-3.5 rounded-xl text-white font-bold text-sm transition-all cursor-pointer disabled:opacity-60"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
                    boxShadow: `0 4px 20px ${accentColor}33`,
                  }}
                >
                  {isVerifying ? "Verifying..." : "Verify & Complete"}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OTPModal;
