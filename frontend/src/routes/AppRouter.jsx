import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import AuthLayout from "../layouts/AuthLayout/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout/DashboardLayout";
import Loader from "../components/Loader/Loader";

import GuestRoute from "./GuestRoute";

// Lazy-loaded pages
const HomePage = lazy(() => import("../pages/HomePage/HomePage"));
const LoginPage = lazy(() => import("../pages/LoginPage/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage/RegisterPage"));
const OTPPage = lazy(() => import("../pages/OTPPage/OTPPage"));
const ConsentPage = lazy(() => import("../pages/ConsentPage/ConsentPage"));
const DashboardPage = lazy(
  () => import("../pages/DashboardPage/DashboardPage"),
);
const ProfilePage = lazy(() => import("../pages/DashboardPage/ProfilePage"));
const AssessmentsPage = lazy(() => import("../pages/DashboardPage/AssessmentsPage"));
const JobsPage = lazy(() => import("../pages/DashboardPage/JobsPage"));
const ApplicationsPage = lazy(() => import("../pages/DashboardPage/ApplicationsPage"));
const MessagesPage = lazy(() => import("../pages/DashboardPage/MessagesPage"));
const NotificationsPage = lazy(() => import("../pages/DashboardPage/NotificationsPage"));
const SettingsPage = lazy(() => import("../pages/DashboardPage/SettingsPage"));
const StudentsPage = lazy(() => import("../pages/DashboardPage/StudentsPage"));
const ReportsPage = lazy(() => import("../pages/DashboardPage/ReportsPage"));
const CandidatesPage = lazy(() => import("../pages/DashboardPage/CandidatesPage"));
const LearningAnalyticsPage = lazy(() => import("../pages/DashboardPage/LearningAnalyticsPage"));
const ManagementDashboard = lazy(() => import("../pages/DashboardPage/ManagementDashboard"));

const StudentLoginPage = lazy(
  () => import("../pages/LoginPage/StudentLoginPage"),
);
const StudentRegisterPage = lazy(
  () => import("../pages/RegisterPage/StudentRegisterPage"),
);
const CompanyLoginPage = lazy(
  () => import("../pages/LoginPage/CompanyLoginPage"),
);
const CompanyRegisterPage = lazy(
  () => import("../pages/RegisterPage/CompanyRegisterPage"),
);
const CollegeLoginPage = lazy(
  () => import("../pages/LoginPage/CollegeLoginPage"),
);
const CollegeRegisterPage = lazy(
  () => import("../pages/RegisterPage/CollegeRegisterPage"),
);
const AdminLoginPage = lazy(() => import("../pages/LoginPage/AdminLoginPage"));
const AuthCallbackPage = lazy(
  () => import("../pages/AuthCallbackPage/AuthCallbackPage"),
);

const fallback = <Loader fullScreen text="Loading…" />;

const AppRouter = () => (
  <Suspense fallback={fallback}>
    <Routes>
      {/* Public home */}
      <Route path="/" element={<HomePage />} />

      {/* Auth routes */}
      <Route
        element={
          <GuestRoute>
            <AuthLayout />
          </GuestRoute>
        }
      >
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/otp" element={<OTPPage />} />
        <Route path="/consent" element={<ConsentPage />} />
      </Route>

      {/* Standalone full-screen unified login */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />

      <Route
        path="/login/student"
        element={
          <GuestRoute>
            <StudentLoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register/student"
        element={
          <GuestRoute>
            <StudentRegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/login/company"
        element={
          <GuestRoute>
            <CompanyLoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register/company"
        element={
          <GuestRoute>
            <CompanyRegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/login/admin"
        element={
          <GuestRoute>
            <AdminLoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register/admin"
        element={
          <GuestRoute>
            <CompanyRegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/login/college"
        element={
          <GuestRoute>
            <CollegeLoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register/college"
        element={
          <GuestRoute>
            <CollegeRegisterPage />
          </GuestRoute>
        }
      />
      <Route
        path="/login/instructor"
        element={
          <GuestRoute>
            <CollegeLoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register/instructor"
        element={
          <GuestRoute>
            <CollegeRegisterPage />
          </GuestRoute>
        }
      />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />

      {/* Protected dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="profile" element={<ProtectedRoute allowedRoles={["student", "instructor", "admin", "manager"]}><ProfilePage /></ProtectedRoute>} />
        <Route path="assessments" element={<ProtectedRoute allowedRoles={["student", "admin"]}><AssessmentsPage /></ProtectedRoute>} />
        <Route path="jobs" element={<ProtectedRoute allowedRoles={["student", "admin"]}><JobsPage /></ProtectedRoute>} />
        <Route path="applications" element={<ProtectedRoute allowedRoles={["student", "admin"]}><ApplicationsPage /></ProtectedRoute>} />
        <Route path="messages" element={<ProtectedRoute allowedRoles={["student", "instructor", "admin", "manager"]}><MessagesPage /></ProtectedRoute>} />
        <Route path="notifications" element={<ProtectedRoute allowedRoles={["student", "instructor", "admin", "manager"]}><NotificationsPage /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute allowedRoles={["student", "instructor", "admin", "manager"]}><SettingsPage /></ProtectedRoute>} />
        <Route path="students" element={<ProtectedRoute allowedRoles={["instructor", "admin"]}><StudentsPage /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute allowedRoles={["instructor", "admin"]}><ReportsPage /></ProtectedRoute>} />
        <Route path="candidates" element={<ProtectedRoute allowedRoles={["admin"]}><CandidatesPage /></ProtectedRoute>} />
        <Route path="analytics" element={<ProtectedRoute allowedRoles={["instructor", "admin"]}><LearningAnalyticsPage /></ProtectedRoute>} />
        <Route path="management" element={<ProtectedRoute allowedRoles={["admin"]}><ManagementDashboard /></ProtectedRoute>} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Suspense>
);

// Inline placeholder for upcoming pages
const PlaceholderPage = ({ title, day }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "400px",
      gap: "12px",
    }}
  >
    <div style={{ fontSize: "48px" }}>🚧</div>
    <h2
      style={{ fontSize: "20px", fontWeight: 700, color: "#1E293B", margin: 0 }}
    >
      {title}
    </h2>
    <p style={{ color: "#64748B", margin: 0 }}>
      Coming in <strong>{day}</strong> of the PlaceMux sprint.
    </p>
    <div
      style={{
        background: "#EBF2FF",
        color: "#5B8DEF",
        padding: "6px 16px",
        borderRadius: "20px",
        fontSize: "13px",
        fontWeight: 600,
      }}
    >
      {day}
    </div>
  </div>
);

export default AppRouter;
