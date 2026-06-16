import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Lock,
  Calendar,
  Users,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import AuthSplitLayout from "../../components/AuthSplitLayout/AuthSplitLayout";
import studentIllustration from "../../assets/student_illustration.png";
import OTPModal from "../../components/OTPModal/OTPModal";
import SuccessModal from "../../components/SuccessModal/SuccessModal";
import PasswordStrength from "../../components/PasswordStrength/PasswordStrength";
import { sendOtp, registerStudent } from "../../services/authService";
import { useAppDispatch } from "../../hooks/useRedux";
import { loginSuccess } from "../../store/authSlice";

const StudentRegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Modals state
  const [showOtp, setShowOtp] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateStep1 = () => {
    if (!fullName || !email || !age || !gender) {
      toast.error("Please fill in all fields in this step");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return false;
    }
    const parsedAge = parseInt(age);
    if (isNaN(parsedAge) || parsedAge <= 0 || parsedAge > 120) {
      toast.error("Please enter a valid age");
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!password || !confirmPassword) {
      toast.error("Please enter and confirm your password");
      return false;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long");
      return false;
    }
    if (!/[A-Z]/.test(password)) {
      toast.error("Password must contain at least one uppercase letter");
      return false;
    }
    if (!/[0-9]/.test(password)) {
      toast.error("Password must contain at least one number");
      return false;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    if (!agreeTerms || !agreePrivacy) {
      toast.error(
        "You must accept the Terms and Conditions and Privacy Policy to continue",
      );
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    if (step === 2 && validateStep2()) setStep(3);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateStep1() || !validateStep2() || !validateStep3()) return;

    setIsSubmitting(true);
    try {
      // Complete student registration first (which triggers OTP generation and sending)
      await registerStudent({
        full_name: fullName,
        email,
        password,
      });
      toast.success("Verification OTP sent to your email");
      setShowOtp(true);
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Registration failed",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpVerified = async (data) => {
    setShowOtp(false);
    if (data?.user) {
      dispatch(
        loginSuccess({
          user: data.user,
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
        })
      );
    }
    setShowSuccess(true);
  };

  return (
    <AuthSplitLayout
      illustrationSrc={studentIllustration}
      title="Start Your Journey With PlaceMux"
      subtitle="Join thousands of students who trust PlaceMux to assess their skills, discover opportunities and build a successful career."
      theme="blue"
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Create Student Account
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Join the ultimate placement engine
          </p>
        </div>

        {/* Multi-step progress bar */}
        <div className="relative flex items-center justify-between">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className="flex flex-col items-center flex-1 relative z-10"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                style={{
                  backgroundColor: step >= s ? "#2563eb" : "#f1f5f9",
                  color: step >= s ? "#ffffff" : "#94a3b8",
                }}
              >
                {step > s ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className="text-[10px] font-bold mt-1 text-slate-400 uppercase tracking-wider">
                {s === 1 ? "Details" : s === 2 ? "Security" : "Agreements"}
              </span>
            </div>
          ))}
          {/* Progress bar line */}
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-100 -z-10" />
          <div
            className="absolute top-4 left-0 h-0.5 bg-blue-600 transition-all duration-300 -z-10"
            style={{ width: `${((step - 1) / 2) * 100}%` }}
          />
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <User className="w-5 h-5" />
                    </span>
                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Mail className="w-5 h-5" />
                    </span>
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />
                  </div>
                </div>

                {/* Age */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Age
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Calendar className="w-5 h-5" />
                    </span>
                    <input
                      type="number"
                      placeholder="Enter your age"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />
                  </div>
                </div>

                {/* Gender */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Gender
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <Users className="w-5 h-5" />
                    </span>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full pl-12 pr-10 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-500 appearance-none cursor-pointer"
                      required
                    >
                      <option value="" disabled>
                        Select your gender
                      </option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                {/* Password */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock className="w-5 h-5" />
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <PasswordStrength password={password} />
                </div>

                {/* Confirm Password */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Lock className="w-5 h-5" />
                    </span>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {confirmPassword && password !== confirmPassword && (
                    <p className="text-xs text-red-500 mt-1 font-semibold">
                      Passwords do not match
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs text-slate-500 space-y-3 leading-relaxed">
                  <h4 className="font-bold text-slate-700">
                    DPDP Act Compliance & Data Consent
                  </h4>
                  <p>
                    By checking the boxes below, you explicitly consent to
                    PlaceMux storing, verifying, and matching your profile and
                    assessment data with verified academic and recruiting
                    organisations.
                  </p>
                </div>

                {/* Terms checkbox */}
                <label className="flex items-start gap-3 cursor-pointer select-none text-slate-500">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                  />

                  <span className="text-xs leading-normal">
                    I agree to the{" "}
                    <span className="text-blue-600 font-bold hover:underline">
                      Terms of Service
                    </span>
                    .
                  </span>
                </label>

                {/* Privacy Policy checkbox */}
                <label className="flex items-start gap-3 cursor-pointer select-none text-slate-500">
                  <input
                    type="checkbox"
                    checked={agreePrivacy}
                    onChange={(e) => setAgreePrivacy(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                  />

                  <span className="text-xs leading-normal">
                    I accept the{" "}
                    <span className="text-blue-600 font-bold hover:underline">
                      Privacy Policy
                    </span>{" "}
                    and consent to DPDP guidelines.
                  </span>
                </label>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="flex gap-4 pt-4">
            {step > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                }}
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                }}
              >
                {isSubmitting ? "Registering..." : "Complete Register"}
              </button>
            )}
          </div>
        </form>

        <div className="text-center text-sm text-slate-500 pt-2">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 font-bold hover:underline transition-colors"
          >
            Login
          </Link>
        </div>
      </div>

      {/* OTP verification Modal */}
      <OTPModal
        isOpen={showOtp}
        onClose={() => setShowOtp(false)}
        email={email}
        role="student"
        onVerifySuccess={handleOtpVerified}
        theme="blue"
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          navigate("/dashboard");
        }}
        title="Registration Successful!"
        message="Your student profile has been created successfully. Welcome aboard! Redirecting you to your dashboard."
        actionLabel="Go to Dashboard"
      />
    </AuthSplitLayout>
  );
};

export default StudentRegisterPage;
