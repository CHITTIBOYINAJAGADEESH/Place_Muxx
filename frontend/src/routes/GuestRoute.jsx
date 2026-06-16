import React from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks/useRedux";

const GuestRoute = ({ children }) => {
  const { isAuthenticated } = useAppSelector((s) => s.auth);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

export default GuestRoute;
