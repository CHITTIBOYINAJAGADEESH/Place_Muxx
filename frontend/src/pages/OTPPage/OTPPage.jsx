import React, { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { loginSuccess } from "../../store/authSlice";
import { authApi } from "../../api/authApi";
import Button from "../../components/Button/Button";

const OTPPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { pendingEmail, otpPurpose } = useAppSelector((s) => s.auth);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [resendMsg, setResendMsg] = useState("");
  const [countdown, setCountdown] = useState(45);

  const refs = useRef([]);

  if (!pendingEmail) {
    navigate("/login");
    return null;
  }

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);
    if (value && index < 5) refs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const updated = [...otp];
    for (let i = 0; i < text.length; i++) updated[i] = text[i];
    setOtp(updated);
    refs.current[Math.min(text.length, 5)]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      setApiError("Please enter all 6 digits");
      return;
    }

    setIsSubmitting(true);
    setApiError("");
    try {
      const { data } = await authApi.verifyOTP({
        email: pendingEmail,
        otp: code,
        purpose: otpPurpose,
      });
      const { access_token, refresh_token, user } = data.data;
      dispatch(
        loginSuccess({
          user,
          accessToken: access_token,
          refreshToken: refresh_token,
        }),
      );
      navigate(otpPurpose === "VERIFY" ? "/consent" : "/dashboard");
    } catch (err) {
      const msg = err?.response?.data?.message || "Invalid or expired OTP.";
      setApiError(msg);
      setOtp(["", "", "", "", "", ""]);
      refs.current[0]?.focus();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setIsResending(true);
    setResendMsg("");
    try {
      if (otpPurpose === "LOGIN") {
        await authApi.login({ email: pendingEmail, password: "" });
      }
      setResendMsg("OTP resent successfully!");
      setCountdown(45);
      const timer = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            clearInterval(timer);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } catch {
      setResendMsg("Could not resend. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  const maskedEmail = pendingEmail.replace(/(.{3})(.*)(@.*)/, "$1***$3");

  return (
    <div className="flex flex-col items-center">
      {/* Centered PlaceMux Logo */}
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/20">
          PM
        </div>
        <span className="text-xl font-bold text-slate-800 tracking-tight">
          PlaceMux
        </span>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-slate-900 mb-1.5">
          Verify your email
        </h2>
        <p className="text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
          We have sent a 6 digit OTP to{" "}
          <strong className="text-slate-700">{maskedEmail}</strong>
        </p>
      </div>

      <form
        className="w-full flex flex-col gap-6"
        onSubmit={handleSubmit}
        noValidate
      >
        {apiError && (
          <div
            className="p-3.5 text-sm font-medium bg-red-50 text-red-700 border border-red-200 rounded-xl"
            role="alert"
          >
            {apiError}
          </div>
        )}
        {resendMsg && (
          <div
            className="p-3.5 text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl"
            role="status"
          >
            {resendMsg}
          </div>
        )}

        {/* 6 Digit Inputs */}
        <div
          className="flex gap-2 justify-center"
          role="group"
          aria-label="OTP input"
        >
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              className={`w-12 h-14 text-center text-xl font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all ${
                digit ? "border-emerald-400 bg-emerald-50/10" : ""
              }`}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              aria-label={`OTP digit ${i + 1}`}
              autoFocus={i === 0}
            />
          ))}
        </div>

        {/* Resend status */}
        <div className="text-center text-xs text-slate-500">
          Didn't receive the code?{" "}
          <button
            type="button"
            className="text-blue-600 font-bold hover:underline disabled:opacity-50 disabled:no-underline"
            onClick={handleResend}
            disabled={countdown > 0 || isResending}
          >
            {countdown > 0
              ? `Resend OTP (00:${countdown < 10 ? "0" : ""}${countdown})`
              : isResending
                ? "Sending..."
                : "Resend OTP"}
          </button>
        </div>

        {/* Verify button */}
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={isSubmitting}
          id="otp-submit-btn"
          className="bg-blue-600 hover:bg-blue-700 font-bold py-3 text-white rounded-xl shadow-md shadow-blue-500/10"
        >
          Verify OTP
        </Button>
      </form>

      {/* Footer */}
      <p className="mt-8 text-sm text-slate-500">
        <Link
          to="/register"
          className="text-blue-600 font-bold hover:underline"
        >
          Back to Register
        </Link>
      </p>
    </div>
  );
};

export default OTPPage;
