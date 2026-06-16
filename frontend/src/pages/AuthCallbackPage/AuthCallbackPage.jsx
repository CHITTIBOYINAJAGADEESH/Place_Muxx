import React, { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAppDispatch } from "../../hooks/useRedux";
import { loginSuccess } from "../../store/authSlice";
import { toast } from "sonner";
import Loader from "../../components/Loader/Loader";

const AuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const access_token = searchParams.get("access_token");
    const refresh_token = searchParams.get("refresh_token");
    const role = searchParams.get("role");
    const full_name = searchParams.get("full_name");
    const error = searchParams.get("error");

    if (error) {
      toast.error("Google authentication failed. Please try again.");
      navigate("/login");
      return;
    }

    if (access_token && refresh_token && role) {
      dispatch(
        loginSuccess({
          user: {
            id: "",
            email: "",
            role,
            full_name: full_name || undefined,
            is_verified: true,
          },
          accessToken: access_token,
          refreshToken: refresh_token,
        }),
      );
      toast.success(`Welcome back${full_name ? `, ${full_name}` : ""}!`);
      navigate("/dashboard", { replace: true });
    } else {
      toast.error("Authentication failed. Missing credentials.");
      navigate("/");
    }
  }, [searchParams, dispatch, navigate]);

  return <Loader fullScreen text="Completing authentication…" />;
};

export default AuthCallbackPage;
