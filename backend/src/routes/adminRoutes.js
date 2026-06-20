"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const adminCrudController = require("../controllers/adminCrudController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");
const { validate } = require("../middleware/validate");
const validators = require("../validators");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);

// Main dashboard statistics can be viewed by manager and company as well
router.get("/dashboard", rbacMiddleware_1.authorize("admin", "manager", "company"), adminController_1.getAdminDashboard);

router.use(rbacMiddleware_1.authorize("admin"));

// Dynamic validators for CRUD entities
const validateCreate = (req, res, next) => {
    const { entity } = req.params;
    let schema;
    if (entity === "students") schema = validators.studentCreateSchema;
    else if (entity === "companies") schema = validators.companyCreateSchema;
    else if (entity === "jobs") schema = validators.adminJobCreateSchema;
    else if (entity === "assessments") schema = validators.assessmentCreateSchema;
    else if (entity === "applications") schema = validators.applicationCreateSchema;
    
    if (schema) {
        return validate(schema)(req, res, next);
    }
    next();
};

const validateUpdate = (req, res, next) => {
    const { entity } = req.params;
    let schema;
    if (entity === "students") schema = validators.studentUpdateSchema;
    else if (entity === "companies") schema = validators.companyUpdateSchema;
    else if (entity === "jobs") schema = validators.adminJobUpdateSchema;
    else if (entity === "assessments") schema = validators.assessmentUpdateSchema;
    else if (entity === "applications") schema = validators.applicationUpdateSchema;
    
    if (schema) {
        return validate(schema)(req, res, next);
    }
    next();
};

// CRUD & Analytics routes
router.get("/crud/stats", adminCrudController.getRecordStats);
router.get("/crud/analytics", adminCrudController.getAnalyticsData);
router.get("/crud/:entity", adminCrudController.listRecords);
router.get("/crud/:entity/:id", adminCrudController.getRecordById);
router.post("/crud/:entity", validateCreate, adminCrudController.createRecord);
router.put("/crud/:entity/:id", validateUpdate, adminCrudController.updateRecord);
router.delete("/crud/:entity/:id", adminCrudController.deleteRecord);

router.get("/users", adminController_1.getAdminUsers);
router.patch("/users/:id/verify", adminController_1.verifyUser);
router.patch("/users/:id/role", adminController_1.changeUserRole);
router.patch("/users/:id/toggle-active", adminController_1.toggleUserActive);
router.get("/audit-logs", adminController_1.getAuditLogs);
router.get("/verifications", adminController_1.getPendingVerifications);

exports.default = router;
