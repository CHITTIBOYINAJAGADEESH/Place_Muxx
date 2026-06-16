// App-wide constants
export const APP_NAME = "PlaceMux";
export const APP_TAGLINE = "Enterprise Placement & Assessment Platform";

export const ROLES = {
  STUDENT: "student",
  COLLEGE: "college",
  COMPANY: "company",
  ADMIN: "admin",
};

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  OTP: "/otp",
  CONSENT: "/consent",
  DASHBOARD: "/dashboard",
  PROFILE: "/dashboard/profile",
  ASSESSMENTS: "/dashboard/assessments",
  JOBS: "/dashboard/jobs",
  SETTINGS: "/dashboard/settings",
};

export const SIDEBAR_ITEMS = [
  { label: "Dashboard", path: "/dashboard", icon: "grid" },
  { label: "Profile", path: "/dashboard/profile", icon: "user" },
  { label: "Assessments", path: "/dashboard/assessments", icon: "clipboard" },
  { label: "Jobs", path: "/dashboard/jobs", icon: "briefcase" },
  { label: "Applications", path: "/dashboard/applications", icon: "list" },
  { label: "Messages", path: "/dashboard/messages", icon: "message" },
  { label: "Notifications", path: "/dashboard/notifications", icon: "bell" },
  { label: "Settings", path: "/dashboard/settings", icon: "settings" },
];

export const CONSENT_ITEMS = [
  {
    type: "DPDP_PROFILE",
    title: "Profile Information",
    description: "Used to build your profile and show relevant opportunities.",
    icon: "👤",
  },
  {
    type: "DPDP_ASSESSMENT",
    title: "Assessment Data",
    description: "Used to evaluate your skills and generate insights.",
    icon: "📋",
  },
  {
    type: "DPDP_PROCTORING",
    title: "Device & Activity Data",
    description: "Used during assessments for proctoring and security.",
    icon: "💻",
  },
  {
    type: "DPDP_COMMUNICATION",
    title: "Communication",
    description: "We may send important updates via email and SMS.",
    icon: "✉️",
  },
];
