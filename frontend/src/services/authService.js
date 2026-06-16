import { authApi } from "../api/authApi";

// ─── Types ────────────────────────────────────────────────────────────────────

// ─── OTP ─────────────────────────────────────────────────────────────────────

export const sendOtp = async (email, role) => {
  const response = await authApi.sendOtp({ email, role });
  return response.data;
};

export const verifyOtp = async (email, otp, purpose = "VERIFY") => {
  const response = await authApi.verifyOTP({ email, otp, purpose });
  return response.data.data;
};

// ─── Registration ─────────────────────────────────────────────────────────────

export const registerStudent = async (data) => {
  const response = await authApi.registerStudent({
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    password: data.password,
  });
  return response.data;
};

export const registerCompany = async (data) => {
  const response = await authApi.registerCompany({
    full_name: data.company_name,
    email: data.email,
    phone: data.contact_number,
    password: data.password,
  });
  return response.data;
};

export const registerAdmin = async (data) => {
  const response = await authApi.registerAdmin({
    full_name: data.company_name || data.full_name,
    email: data.email,
    phone: data.contact_number || data.phone,
    password: data.password,
  });
  return response.data;
};

export const registerCollege = async (data) => {
  const response = await authApi.registerCollege({
    full_name: data.college_name,
    email: data.email,
    phone: data.contact_number,
    password: data.password,
  });
  return response.data;
};

export const registerInstructor = async (data) => {
  const response = await authApi.registerInstructor({
    full_name: data.college_name || data.full_name,
    email: data.email,
    phone: data.contact_number || data.phone,
    password: data.password,
  });
  return response.data;
};

// ─── Login ────────────────────────────────────────────────────────────────────

export const loginUser = async (data, _role) => {
  const response = await authApi.login({
    email: data.email,
    password: data.password,
    college_id: data.college_id,
    department_id: data.department_id,
  });
  return response.data.data;
};

// ─── Forgot Password ──────────────────────────────────────────────────────────

export const forgotPassword = async (email) => {
  const response = await authApi.forgotPassword({ email });
  return response.data;
};

export const resetPassword = async (email, otp, new_password) => {
  const response = await authApi.resetPassword({ email, otp, new_password });
  return response.data;
};
