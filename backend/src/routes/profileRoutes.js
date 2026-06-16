"use strict";

Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = require("express");
const profileController_1 = require("../controllers/profileController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const rbacMiddleware_1 = require("../middleware/rbacMiddleware");

const router = (0, express_1.Router)();

router.use(authMiddleware_1.authenticate);
router.use(rbacMiddleware_1.authorize("student", "instructor", "admin"));

router.get('/me', profileController_1.getMyProfile);
router.put('/me', profileController_1.updateProfile);

exports.default = router;