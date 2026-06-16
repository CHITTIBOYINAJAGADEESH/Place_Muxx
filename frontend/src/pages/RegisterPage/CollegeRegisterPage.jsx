import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  Mail,
  Lock,
  Phone,
  GraduationCap,
  Award,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import AuthSplitLayout from "../../components/AuthSplitLayout/AuthSplitLayout";
import collegeIllustration from "../../assets/college_illustration.png";
import OTPModal from "../../components/OTPModal/OTPModal";
import SuccessModal from "../../components/SuccessModal/SuccessModal";
import PasswordStrength from "../../components/PasswordStrength/PasswordStrength";
import { sendOtp, registerInstructor } from "../../services/authService";
import { useAppDispatch } from "../../hooks/useRedux";
import { loginSuccess } from "../../store/authSlice";

const CollegeRegisterPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [step, setStep] = useState(1);
  const [collegeName, setCollegeName] = useState("");
  const [email, setEmail] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [instituteType, setInstituteType] = useState("");
  const [accreditation, setAccreditation] = useState("");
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
    if (
      !collegeName ||
      !email ||
      !contactNumber ||
      !instituteType ||
      !accreditation
    ) {
      toast.error("Please fill in all fields in this step");
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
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
      // Complete college registration first (which triggers OTP generation and sending)
      await registerInstructor({
        college_name: collegeName,
        email,
        contact_number: contactNumber,
        institute_type: instituteType,
        accreditation,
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
      illustrationSrc={collegeIllustration}
      title="Empowering Instructors. Enabling Futures."
      subtitle="Manage campus placements, review student profiles, and track student success — all in one dashboard."
      theme="purple"
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Register Instructor
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Register your instructor account
          </p>
        </div>

        {/* Progress Bar */}
        <div className="relative flex items-center justify-between">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className="flex flex-col items-center flex-1 relative z-10"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300"
                style={{
                  backgroundColor: step >= s ? "#7c3aed" : "#f1f5f9",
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
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-100 -z-10" />
          <div
            className="absolute top-4 left-0 h-0.5 bg-purple-600 transition-all duration-300 -z-10"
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
                {/* College Name */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    College/Institute Name
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Building2 className="w-5 h-5" />
                    </span>
                    <input
                      type="text"
                      placeholder="Enter college name"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Institutional Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Mail className="w-5 h-5" />
                    </span>
                    <input
                      type="email"
                      placeholder="Enter official email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />
                  </div>
                </div>

                {/* Contact Number */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Contact Number
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Phone className="w-5 h-5" />
                    </span>
                    <input
                      type="tel"
                      placeholder="Enter contact number"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />
                  </div>
                </div>

                {/* Institute Type */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Institute Type
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                      <GraduationCap className="w-5 h-5" />
                    </span>
                    <select
                      value={instituteType}
                      onChange={(e) => setInstituteType(e.target.value)}
                      className="w-full pl-12 pr-10 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl outline-none text-sm transition-all text-slate-500 appearance-none cursor-pointer"
                      required
                    >
                      <option value="" disabled>
                        Select Type
                      </option>
                      <option value="Government">Government / State</option>
                      <option value="Private">Private University</option>
                      <option value="Deemed">Deemed University</option>
                      <option value="Autonomous">Autonomous College</option>
                    </select>
                  </div>
                </div>

                {/* Accreditation */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Accreditation (NAAC/NIRF/NBA)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Award className="w-5 h-5" />
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. NAAC A+, NIRF Rank 45"
                      value={accreditation}
                      onChange={(e) => setAccreditation(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
                      required
                    />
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
                      className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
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
                      className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-purple-500 focus:ring-2 focus:ring-purple-500/10 rounded-xl outline-none text-sm transition-all text-slate-800"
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
                    className="mt-0.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500 w-4 h-4 cursor-pointer"
                  />

                  <span className="text-xs leading-normal">
                    I agree to the{" "}
                    <span className="text-purple-600 font-bold hover:underline">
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
                    className="mt-0.5 rounded border-slate-300 text-purple-600 focus:ring-purple-500 w-4 h-4 cursor-pointer"
                  />

                  <span className="text-xs leading-normal">
                    I accept the{" "}
                    <span className="text-purple-600 font-bold hover:underline">
                      Privacy Policy
                    </span>{" "}
                    and consent to DPDP guidelines.
                  </span>
                </label>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Controls */}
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
                className="flex-1 py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
                }}
              >
                Next <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg transition-all text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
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
            className="text-purple-600 font-bold hover:underline transition-colors"
          >
            Login
          </Link>
        </div>
      </div>

      <OTPModal
        isOpen={showOtp}
        onClose={() => setShowOtp(false)}
        email={email}
        role="instructor"
        onVerifySuccess={handleOtpVerified}
        theme="purple"
      />

      <SuccessModal
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          navigate("/dashboard");
        }}
        title="Instructor Registered Successfully!"
        message="Your instructor registration request has been submitted. Redirecting you to your dashboard."
        actionLabel="Go to Dashboard"
      />
    </AuthSplitLayout>
  );
};

export default CollegeRegisterPage;
