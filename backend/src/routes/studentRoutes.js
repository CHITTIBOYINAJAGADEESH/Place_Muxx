"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const studentController_1 = require("../controllers/studentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);
router.use(rbacMiddleware_1.authorize("student", "admin"));

router.get("/dashboard", studentController_1.getStudentDashboard);
router.get("/jobs", studentController_1.getJobs);
router.get("/applications", studentController_1.getMyApplications);
router.post("/apply/:jobId", studentController_1.applyJob);
router.get("/profile", studentController_1.getStudentProfile);
router.patch("/profile", studentController_1.updateStudentProfile);
router.get("/recommendations", studentController_1.getCareerRecommendations);

exports.default = router;
