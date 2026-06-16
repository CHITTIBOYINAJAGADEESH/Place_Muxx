"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const notificationController_1 = require("../controllers/notificationController");
const authMiddleware_1 = require("../middleware/authMiddleware");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);

router.get("/", notificationController_1.getNotifications);
router.post("/mark-read", notificationController_1.markAllAsRead);
router.patch("/:id/read", notificationController_1.markAsRead);
router.delete("/:id", notificationController_1.deleteNotification);

exports.default = router;
