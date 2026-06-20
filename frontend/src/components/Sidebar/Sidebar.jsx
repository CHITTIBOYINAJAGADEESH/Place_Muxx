import React from "react";
import { NavLink } from "react-router-dom";
import { useAppSelector } from "../../hooks/useRedux";
import { SIDEBAR_ITEMS } from "../../constants";

const iconMap = {
  grid: "📊",
  user: "👤",
  clipboard: "📝",
  briefcase: "💼",
  list: "📄",
  message: "💬",
  bell: "🔔",
  settings: "⚙️",
};

const Sidebar = ({ isOpen, onClose, onOpenHelp }) => {
  const { user } = useAppSelector((s) => s.auth);

  const getItems = () => {
    if (user?.role === "instructor" || user?.role === "college") {
      return [
        { label: "Dashboard", path: "/dashboard", icon: "grid" },
        { label: "Learning Analytics", path: "/dashboard/analytics", icon: "grid" },
        { label: "Students", path: "/dashboard/students", icon: "list" },
        { label: "Placement Reports", path: "/dashboard/reports", icon: "clipboard" },
        { label: "Notifications", path: "/dashboard/notifications", icon: "bell" },
        { label: "Settings", path: "/dashboard/settings", icon: "settings" },
      ];
    }
    if (user?.role === "manager") {
      return [
        { label: "Dashboard", path: "/dashboard", icon: "grid" },
        { label: "Profile", path: "/dashboard/profile", icon: "user" },
        { label: "Notifications", path: "/dashboard/notifications", icon: "bell" },
        { label: "Settings", path: "/dashboard/settings", icon: "settings" },
      ];
    }
    if (user?.role === "admin") {
      return [
        { label: "Dashboard", path: "/dashboard", icon: "grid" },
        { label: "Record Manager", path: "/dashboard/management", icon: "list" },
        { label: "Learning Analytics", path: "/dashboard/analytics", icon: "grid" },
        { label: "Students", path: "/dashboard/students", icon: "list" },
        { label: "Placement Reports", path: "/dashboard/reports", icon: "clipboard" },
        { label: "Jobs", path: "/dashboard/jobs", icon: "briefcase" },
        { label: "Candidates", path: "/dashboard/candidates", icon: "list" },
        { label: "Notifications", path: "/dashboard/notifications", icon: "bell" },
        { label: "Settings", path: "/dashboard/settings", icon: "settings" },
      ];
    }
    if (user?.role === "company") {
      return [
        { label: "Dashboard", path: "/dashboard", icon: "grid" },
        { label: "Jobs", path: "/dashboard/jobs", icon: "briefcase" },
        { label: "Candidates", path: "/dashboard/candidates", icon: "list" },
        { label: "Applications", path: "/dashboard/applications", icon: "list" },
        { label: "Notifications", path: "/dashboard/notifications", icon: "bell" },
        { label: "Settings", path: "/dashboard/settings", icon: "settings" },
      ];
    }
    // Student, default
    return [
      { label: "Dashboard", path: "/dashboard", icon: "grid" },
      { label: "Profile", path: "/dashboard/profile", icon: "user" },
      { label: "Assessments", path: "/dashboard/assessments", icon: "clipboard" },
      { label: "Jobs", path: "/dashboard/jobs", icon: "briefcase" },
      { label: "Applications", path: "/dashboard/applications", icon: "list" },
      { label: "Notifications", path: "/dashboard/notifications", icon: "bell" },
      { label: "Settings", path: "/dashboard/settings", icon: "settings" },
    ];
  };

  const items = getItems();

  return (
    <>
      {/* Mobile Sidebar Overlay Backdrop */}
      <div 
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Sidebar drawer container */}
      <aside className={`w-64 bg-white border-r border-slate-100 flex flex-col flex-shrink-0 h-screen fixed md:sticky top-0 left-0 z-50 transition-transform duration-300 ease-in-out md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        {/* Brand logo at top */}
        <div className="h-20 px-6 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-extrabold text-sm shadow-md shadow-blue-500/20">
              PM
            </div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">
              PlaceMux
            </span>
          </div>
          <button
            onClick={onClose}
            className="md:hidden p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
            aria-label="Close sidebar"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`
              }
              aria-label={item.label}
            >
              <span className="text-base" aria-hidden>
                {iconMap[item.icon] || "•"}
              </span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Help card footer */}
        <div className="p-4 border-t border-slate-100 flex-shrink-0">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center">
            <p className="text-xs font-bold text-slate-800 mb-1">Need Help?</p>
            <p className="text-[10px] text-slate-500 leading-normal mb-3">
              Visit our help center or contact support.
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenHelp();
              }}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-3 border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 rounded-xl transition-all shadow-sm"
            >
              <span>❓</span>
              <span>Help Center</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
