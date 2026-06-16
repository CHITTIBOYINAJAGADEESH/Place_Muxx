"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const analyticsController_1 = require("../controllers/analyticsController");
const authMiddleware_1 = require("../middleware/authMiddleware");

const router = (0, express_1.Router)();

// Public metadata routes for dropdown selections (e.g. login/register/profile)
router.get("/public/colleges", analyticsController_1.getPublicColleges);
router.get("/public/departments", analyticsController_1.getPublicDepartments);

// Protect all analytics routes with authentication
router.use(authMiddleware_1.authenticate);

router.get("/students", analyticsController_1.getStudents);
router.get("/students/search", analyticsController_1.searchStudents);
router.get("/students/:id", analyticsController_1.getStudentById);
router.get("/dashboard/stats", analyticsController_1.getDashboardStats);

exports.default = router;
