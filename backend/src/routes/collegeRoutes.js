"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const collegeController_1 = require("../controllers/collegeController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);
router.use(rbacMiddleware_1.authorize("instructor", "admin"));

router.get("/dashboard", collegeController_1.getCollegeDashboard);
router.get("/students", collegeController_1.getCollegeStudents);
router.post("/students", collegeController_1.addStudent);
router.delete("/students/:id", collegeController_1.removeStudent);
router.get("/placements", collegeController_1.getCollegePlacements);
router.get("/reports", collegeController_1.getCollegeReports);

exports.default = router;
