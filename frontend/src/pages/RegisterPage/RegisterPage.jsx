import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAppDispatch } from "../../hooks/useRedux";
import { setPendingEmail, setLoading } from "../../store/authSlice";
import { authApi } from "../../api/authApi";
import Button from "../../components/Button/Button";
import { Eye, EyeOff } from "lucide-react";

const schema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[0-9]/, "Include at least one number"),
  role: z.enum(["student", "instructor", "admin", "manager"]),
  agree: z
    .boolean()
    .refine((val) => val === true, "You must agree to the Terms & Conditions"),
});

const RegisterPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: "student" },
  });

  const selectedRole = watch("role");

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setApiError("");
    dispatch(setLoading(true));
    try {
      await authApi.register({
        full_name: data.full_name,
        email: data.email,
        phone: data.phone || undefined,
        password: data.password,
        role: data.role,
      });
      dispatch(setPendingEmail({ email: data.email, purpose: "VERIFY" }));
      navigate("/otp");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Registration failed. Please try again.";
      setApiError(msg);
    } finally {
      setIsSubmitting(false);
      dispatch(setLoading(false));
    }
  };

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
          Create your account
        </h2>
        <p className="text-sm text-slate-500">
          Join PlaceMux and start your journey
        </p>
      </div>

      <form
        className="w-full flex flex-col gap-4"
        onSubmit={handleSubmit(onSubmit)}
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

        {/* Role Selector Segmented Controls */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          {["student", "instructor", "admin", "manager"].map((r) => (
            <button
              key={r}
              type="button"
              className={`flex-1 py-2 text-xs font-bold rounded-lg capitalize transition-all ${
                selectedRole === r
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              onClick={() => setValue("role", r)}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Full Name Field */}
        <div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              👤
            </span>
            <input
              type="text"
              placeholder="Full Name"
              className={`w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400 ${
                errors.full_name ? "border-red-500 bg-red-50/10" : ""
              }`}
              {...register("full_name")}
            />
          </div>
          {errors.full_name && (
            <p className="mt-1 text-xs text-red-600 font-semibold">
              {errors.full_name.message}
            </p>
          )}
        </div>

        {/* Email Address Field */}
        <div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              ✉️
            </span>
            <input
              type="email"
              placeholder="Email Address"
              className={`w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400 ${
                errors.email ? "border-red-500 bg-red-50/10" : ""
              }`}
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-xs text-red-600 font-semibold">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Phone Number Field */}
        <div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              📞
            </span>
            <input
              type="tel"
              placeholder="Phone Number"
              className={`w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400 ${
                errors.phone ? "border-red-500 bg-red-50/10" : ""
              }`}
              {...register("phone")}
            />
          </div>
          {errors.phone && (
            <p className="mt-1 text-xs text-red-600 font-semibold">
              {errors.phone.message}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
              🔒
            </span>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              className={`w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-xl outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400 ${
                errors.password ? "border-red-500 bg-red-50/10" : ""
              }`}
              {...register("password")}
            />

            <button
              type="button"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 outline-none"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-600 font-semibold">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Checkbox */}
        <div>
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              {...register("agree")}
            />

            <span className="text-xs text-slate-500 leading-normal">
              I agree to the{" "}
              <span className="text-blue-600 font-bold hover:underline">
                Terms & Conditions
              </span>
            </span>
          </label>
          {errors.agree && (
            <p className="mt-1 text-xs text-red-600 font-semibold">
              {errors.agree.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={isSubmitting}
          id="register-submit-btn"
          className="mt-2 bg-blue-600 hover:bg-blue-700 font-bold py-3 text-white rounded-xl shadow-md shadow-blue-500/10"
        >
          Send OTP
        </Button>
      </form>

      {/* Footer */}
      <p className="mt-8 text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/login" className="text-blue-600 font-bold hover:underline">
          Login
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;
