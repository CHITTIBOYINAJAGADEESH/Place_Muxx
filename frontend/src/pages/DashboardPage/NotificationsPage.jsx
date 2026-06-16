import React, { useEffect, useState } from "react";
import { Trash2, Shield, Briefcase, Check } from "lucide-react";
import { toast } from "sonner";
import { getSocket } from "../../services/socket";
import { notificationApi } from "../../api/notificationApi";

const formatTimeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  if (isNaN(diffMs) || diffMs < 0) return "Just now";
  
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return "Just now";
  if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? "s" : ""} ago`;
  if (diffHour < 24) return `${diffHour} hour${diffHour > 1 ? "s" : ""} ago`;
  return `${diffDay} day${diffDay > 1 ? "s" : ""} ago`;
};

const getNotificationUI = (type) => {
  switch (type) {
    case "SYSTEM":
      return {
        icon: <Shield className="w-4 h-4 text-blue-600" />,
        iconBg: "bg-blue-50 border-blue-100"
      };
    case "PLACEMENTS":
      return {
        icon: <Briefcase className="w-4 h-4 text-emerald-600" />,
        iconBg: "bg-emerald-50 border-emerald-100"
      };
    case "VERIFICATION":
      return {
        icon: <Shield className="w-4 h-4 text-amber-600" />,
        iconBg: "bg-amber-50 border-amber-100"
      };
    case "APPLICATION":
    default:
      return {
        icon: <Briefcase className="w-4 h-4 text-indigo-600" />,
        iconBg: "bg-indigo-50 border-indigo-100"
      };
  }
};

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      const res = await notificationApi.getNotifications();
      setNotifications(res.data?.notifications || []);
    } catch (err) {
      console.error("Failed to load notifications:", err);
      toast.error("Failed to load notifications.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const socket = getSocket();
    if (socket) {
      const handleNewNotification = (notif) => {
        setNotifications(prev => [
          {
            id: notif.id,
            title: notif.title || (notif.type === "VERIFICATION" ? "Verification Request Updated" : "Job Application Status Update"),
            description: notif.text || notif.description,
            created_at: notif.date || new Date().toISOString(),
            type: notif.type || "SYSTEM",
            read: false
          },
          ...prev
        ]);
      };
      
      socket.on("notification", handleNewNotification);
      return () => {
        socket.off("notification", handleNewNotification);
      };
    }
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success("All notifications marked as read!");
    } catch (err) {
      console.error("Error marking all read:", err);
      toast.error("Failed to mark all notifications as read.");
    }
  };

  const handleClearNotification = async (id) => {
    try {
      await notificationApi.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      toast.info("Notification dismissed.");
    } catch (err) {
      console.error("Error deleting notification:", err);
      toast.error("Failed to dismiss notification.");
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in font-sans">
      {/* Header */}
      <div className="flex justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5 flex items-center gap-2">
            Notification Feed
          </h1>
          <p className="text-sm text-slate-500">
            Stay updated with real-time activities about job applications, assessments, and system logs.
          </p>
        </div>

        <button
          onClick={handleMarkAllRead}
          disabled={notifications.length === 0}
          className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-xs font-bold text-slate-700 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Check className="w-4 h-4" /> Mark All as Read
        </button>
      </div>

      {/* List */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 space-y-4 shadow-sm">
        {isLoading ? (
          <div className="text-center py-12 text-slate-400 font-semibold animate-pulse">
            Loading your notification feed...
          </div>
        ) : notifications.map((notif) => {
          const { icon, iconBg } = getNotificationUI(notif.type);
          return (
            <div
              key={notif.id}
              className={`p-4 border rounded-xl flex items-start justify-between gap-4 transition-all ${
                notif.read 
                  ? "bg-white border-slate-100/60 opacity-75" 
                  : "bg-slate-50 border-blue-100/50 shadow-sm"
              }`}
            >
              <div className="flex gap-4">
                <div className={`w-9 h-9 border rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                  {icon}
                </div>
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <h3 className="text-sm font-bold text-slate-800">{notif.title}</h3>
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 bg-white border border-slate-150 rounded text-slate-500 tracking-wide">
                      {notif.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{notif.description}</p>
                  <p className="text-[10px] text-slate-400 font-semibold mt-2">{formatTimeAgo(notif.created_at)}</p>
                </div>
              </div>

              <button
                onClick={() => handleClearNotification(notif.id)}
                className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-slate-100 transition-all cursor-pointer flex-shrink-0"
                title="Dismiss"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}

        {!isLoading && notifications.length === 0 && (
          <div className="text-center py-12 text-slate-400 font-semibold">
            No new notifications. Everything is quiet!
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
