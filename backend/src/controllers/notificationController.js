"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteNotification = exports.markAsRead = exports.markAllAsRead = exports.getNotifications = void 0;

const { prisma } = require("../config/database");
const { sendSuccess, sendError } = require("../utils/response");

// GET /api/notifications
const getNotifications = async (req, res) => {
    const userId = req.user.userId;
    try {
        let notifications = await prisma.notification.findMany({
            where: { user_id: userId },
            orderBy: { created_at: "desc" }
        });
        
        if (notifications.length === 0) {
            const now = new Date();
            try {
                await prisma.notification.createMany({
                    data: [
                        {
                            user_id: userId,
                            title: "Google Authentication Connected",
                            description: "You have successfully linked your Google OAuth profile for fast, single-click sign-in to PlaceMux.",
                            type: "SYSTEM",
                            read: false,
                            created_at: new Date(now.getTime() - 10 * 60 * 1000)
                        },
                        {
                            user_id: userId,
                            title: "New Job Match: Associate Software Engineer",
                            description: "TechNova Solutions posted a new job matching your technical skills: React, Node.js, and PostgreSQL. Apply now!",
                            type: "PLACEMENTS",
                            read: false,
                            created_at: new Date(now.getTime() - 2 * 60 * 60 * 1000)
                        }
                    ]
                });
                
                notifications = await prisma.notification.findMany({
                    where: { user_id: userId },
                    orderBy: { created_at: "desc" }
                });
            } catch (seedErr) {
                console.error("Failed to seed initial notifications:", seedErr);
            }
        }
        
        (0, sendSuccess)(res, { notifications });
    } catch (err) {
        console.error("Failed to get notifications:", err);
        (0, sendError)(res, "Failed to fetch notifications", 500);
    }
};
exports.getNotifications = getNotifications;

// POST /api/notifications/mark-read
const markAllAsRead = async (req, res) => {
    const userId = req.user.userId;
    try {
        await prisma.notification.updateMany({
            where: { user_id: userId },
            data: { read: true }
        });
        (0, sendSuccess)(res, null, "All notifications marked as read");
    } catch (err) {
        console.error("Failed to mark all as read:", err);
        (0, sendError)(res, "Failed to mark notifications as read", 500);
    }
};
exports.markAllAsRead = markAllAsRead;

// PATCH /api/notifications/:id/read
const markAsRead = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;
    try {
        const notification = await prisma.notification.findUnique({ where: { id } });
        if (!notification || notification.user_id !== userId) {
            (0, sendError)(res, "Notification not found", 404);
            return;
        }
        await prisma.notification.update({
            where: { id },
            data: { read: true }
        });
        (0, sendSuccess)(res, null, "Notification marked as read");
    } catch (err) {
        console.error("Failed to mark as read:", err);
        (0, sendError)(res, "Failed to mark notification as read", 500);
    }
};
exports.markAsRead = markAsRead;

// DELETE /api/notifications/:id
const deleteNotification = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;
    try {
        const notification = await prisma.notification.findUnique({ where: { id } });
        if (!notification || notification.user_id !== userId) {
            (0, sendError)(res, "Notification not found", 404);
            return;
        }
        await prisma.notification.delete({ where: { id } });
        (0, sendSuccess)(res, null, "Notification deleted");
    } catch (err) {
        console.error("Failed to delete notification:", err);
        (0, sendError)(res, "Failed to delete notification", 500);
    }
};
exports.deleteNotification = deleteNotification;
