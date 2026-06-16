import React, { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import ChatDrawer from "../../components/ChatDrawer/ChatDrawer";
import { useAppDispatch, useAppSelector } from "../../hooks/useRedux";
import { logout } from "../../store/authSlice";
import { authApi } from "../../api/authApi";
import { initSocket, disconnectSocket } from "../../services/socket";
import { toast } from "sonner";
import { notificationApi } from "../../api/notificationApi";

const DashboardLayout = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refreshToken } = useAppSelector((s) => s.auth);
  const [notificationCount, setNotificationCount] = useState(0); // start with 0, fetch dynamically
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Auto-close mobile sidebar when path changes
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (user?.id) {
      notificationApi.getNotifications()
        .then(res => {
          const unreadCount = res.data?.notifications?.filter(n => !n.read).length || 0;
          setNotificationCount(unreadCount);
        })
        .catch(err => console.error("Error fetching notifications:", err));

      const socket = initSocket(user.id);
      
      socket.on("notification", (notif) => {
        setNotificationCount(c => c + 1);
        const alertTitle = notif.title || (
          notif.type === "VERIFICATION" ? "Verification Status Update" :
          notif.type === "APPLICATION" ? "Job Application Update" :
          notif.type === "PLACEMENTS" ? "Placement Alert" : "System Alert"
        );
        toast.message(`🔔 ${alertTitle}`, {
          description: notif.text || notif.description
        });
      });
    }

    return () => {
      disconnectSocket();
    };
  }, [user]);

  const handleLogout = async () => {
    try {
      await authApi.logout(refreshToken || undefined);
    } catch {
      /* ignore */
    }
    disconnectSocket();
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Sidebar - left */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        onOpenHelp={() => setIsChatOpen(true)} 
      />

      {/* Main Content Area - right */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Right side page header */}
        <header className="h-20 bg-white border-b border-slate-100 px-4 md:px-8 flex items-center justify-between flex-shrink-0">
          {/* Hamburger toggle for mobile sidebar */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden p-2.5 hover:bg-slate-50 text-slate-500 hover:text-slate-800 rounded-xl transition-all cursor-pointer flex items-center justify-center border border-slate-100/50"
            aria-label="Open navigation menu"
          >
            <span className="text-xl font-bold">☰</span>
          </button>

          <div className="flex items-center gap-6 ml-auto">
            {/* Notification bell with dynamic badge */}
            <button 
              onClick={() => {
                setNotificationCount(0);
                navigate("/dashboard/notifications");
              }}
              className="relative w-10 h-10 hover:bg-slate-50 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
            >
              <span className="text-xl">🔔</span>
              {notificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-red-500 border-2 border-white rounded-full text-[9px] font-black text-white flex items-center justify-center animate-bounce">
                  {notificationCount}
                </span>
              )}
            </button>

            {/* User profile dropdown info */}
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="text-right">
                <p className="text-sm font-bold text-slate-800 leading-tight">
                  {user?.full_name || user?.email?.split("@")[0] || "User"}
                </p>
                <p className="text-xs text-slate-500 capitalize leading-tight">
                  {user?.role || "Student"}
                </p>
              </div>
              <div className="relative group">
                <button className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-extrabold text-sm border-2 border-blue-50 hover:border-blue-200 transition-all">
                  {user?.full_name?.[0]?.toUpperCase() || "A"}
                </button>
                {/* Simple logout dropdown */}
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all p-1.5 z-50">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 rounded-lg font-semibold transition-all"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </main>
      </div>

      {/* Dynamic AI Chat Assistant Drawer */}
      <ChatDrawer isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default DashboardLayout;
