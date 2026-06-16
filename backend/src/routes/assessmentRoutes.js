"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const assessmentController_1 = require("../controllers/assessmentController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);
router.use(rbacMiddleware_1.authorize("student"));

router.post("/generate", assessmentController_1.generateAssessment);
router.post("/submit", assessmentController_1.submitAssessment);
router.delete("/sessions/:id", assessmentController_1.deleteAssessmentSession);

exports.default = router;