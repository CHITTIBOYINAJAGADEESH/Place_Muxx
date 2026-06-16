"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);
router.use(rbacMiddleware_1.authorize("admin"));

router.get("/dashboard", adminController_1.getAdminDashboard);
router.get("/users", adminController_1.getAdminUsers);
router.patch("/users/:id/verify", adminController_1.verifyUser);
router.patch("/users/:id/role", adminController_1.changeUserRole);
router.patch("/users/:id/toggle-active", adminController_1.toggleUserActive);
router.get("/audit-logs", adminController_1.getAuditLogs);
router.get("/verifications", adminController_1.getPendingVerifications);

exports.default = router;
