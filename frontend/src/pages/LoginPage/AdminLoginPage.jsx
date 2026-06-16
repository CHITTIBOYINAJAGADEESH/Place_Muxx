import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import AuthSplitLayout from "../../components/AuthSplitLayout/AuthSplitLayout";
import OTPModal from "../../components/OTPModal/OTPModal";
import ForgotPasswordModal from "../../components/ForgotPasswordModal/ForgotPasswordModal";
import adminIllustration from "../../assets/admin_illustration.png";
import { loginUser } from "../../services/authService";
import { useAppDispatch } from "../../hooks/useRedux";
import { loginSuccess } from "../../store/authSlice";

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }
    setIsSubmitting(true);
    try {
      const data = await loginUser({ email, password }, "admin");
      dispatch(
        loginSuccess({
          user: data.user,
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
        }),
      );
      toast.success("Admin login successful!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Invalid admin credentials");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthSplitLayout
      illustrationSrc={adminIllustration}
      title="Administrator Panel Access Control"
      subtitle="Secure admin environment. Authorized access only. Monitor systems and manage operations."
      theme="blue"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        <div>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-red-600" />
            </div>
            <span className="text-xs font-bold text-red-600 uppercase tracking-widest">
              System Admin
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-800">Admin Login</h2>
          <p className="text-sm text-slate-400 mt-1.5">
            Sign in to manage the PlaceMux system
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Mail className="w-5 h-5" />
              </span>
              <input
                id="admin-login-email"
                type="email"
                placeholder="Admin email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/10 rounded-xl outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Lock className="w-5 h-5" />
              </span>
              <input
                id="admin-login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 focus:ring-2 focus:ring-red-500/10 rounded-xl outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400"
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
          </div>

          {/* Remember me & Forgot password */}
          <div className="flex items-center justify-between text-sm pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none text-slate-500">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
              />

              <span>Remember me</span>
            </label>
            <button
              type="button"
              onClick={() => setShowForgot(true)}
              className="text-blue-600 hover:underline font-semibold transition-colors cursor-pointer text-sm"
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit button */}
          <button
            id="admin-login-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-500/15 transition-all text-sm cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? "Logging in..." : "Secure Login"}
          </button>
        </form>
      </motion.div>

      <ForgotPasswordModal
        isOpen={showForgot}
        onClose={() => setShowForgot(false)}
      />
    </AuthSplitLayout>
  );
};

export default AdminLoginPage;
