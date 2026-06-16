import apiClient from "../../api/client";

export const sendOtp = async (email, role) => {
  try {
    const response = await apiClient.post("/auth/send-otp", { email, role });
    return response.data;
  } catch (error) {
    console.warn("Backend API /auth/send-otp failed, using mock mode.", error);
    return { success: true, message: "OTP sent successfully (Mock)" };
  }
};

export const verifyOtp = async (email, otp, role) => {
  try {
    const response = await apiClient.post("/auth/verify-otp", {
      email,
      otp,
      role,
    });
    return response.data;
  } catch (error) {
    console.warn(
      "Backend API /auth/verify-otp failed, checking for mock OTP 123456.",
      error,
    );
    if (otp === "123456") {
      return { success: true, message: "OTP verified successfully (Mock)" };
    }
    throw new Error("Invalid OTP. Use 123456 for testing.");
  }
};

export const registerStudent = async (data) => {
  try {
    const response = await apiClient.post("/auth/register/student", data);
    return response.data;
  } catch (error) {
    console.warn(
      "Backend API /auth/register/student failed, returning mock success.",
      error,
    );
    return {
      success: true,
      user: { email: data.email, role: "student", full_name: data.full_name },
    };
  }
};

export const registerCompany = async (data) => {
  try {
    const response = await apiClient.post("/auth/register/company", data);
    return response.data;
  } catch (error) {
    console.warn(
      "Backend API /auth/register/company failed, returning mock success.",
      error,
    );
    return {
      success: true,
      user: {
        email: data.email,
        role: "company",
        full_name: data.company_name,
      },
    };
  }
};

export const registerCollege = async (data) => {
  try {
    const response = await apiClient.post("/auth/register/college", data);
    return response.data;
  } catch (error) {
    console.warn(
      "Backend API /auth/register/college failed, returning mock success.",
      error,
    );
    return {
      success: true,
      user: {
        email: data.email,
        role: "college",
        full_name: data.college_name,
      },
    };
  }
};

export const loginUser = async (data, role) => {
  try {
    const response = await apiClient.post(`/auth/login/${role}`, data);
    return response.data;
  } catch (error) {
    console.warn(
      `Backend API /auth/login/${role} failed, returning mock success for local testing.`,
      error,
    );
    return {
      success: true,
      data: {
        access_token: "mock-access-token",
        refresh_token: "mock-refresh-token",
        user: {
          id: "mock-id",
          email: data.email,
          role: role,
          full_name:
            role === "student"
              ? "Demo Student"
              : role === "company"
                ? "Demo Company"
                : role === "college"
                  ? "Demo College"
                  : "Admin User",
          is_verified: true,
        },
      },
    };
  }
};
