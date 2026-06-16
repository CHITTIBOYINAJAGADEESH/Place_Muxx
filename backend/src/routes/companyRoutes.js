"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const companyController_1 = require("../controllers/companyController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);
router.use(rbacMiddleware_1.authorize("admin"));

router.get("/dashboard", companyController_1.getCompanyDashboard);
router.get("/jobs", companyController_1.getCompanyJobs);
router.post("/jobs", companyController_1.createJob);
router.patch("/jobs/:id", companyController_1.updateJob);
router.delete("/jobs/:id", companyController_1.deleteJob);
router.get("/applications", companyController_1.getCompanyApplications);
router.patch("/applications/:id", companyController_1.updateApplicationStatus);
router.get("/candidates", companyController_1.searchCandidates);

exports.default = router;
