"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdminOrInstructor = exports.requireInstructor = exports.requireAdminOrCollege = exports.requireAdmin = exports.requireCompany = exports.requireCollege = exports.requireStudent = exports.authorize = void 0;

const response_1 = require("../utils/response");

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            (0, response_1.sendError)(res, 'Unauthorized', 401);
            return;
        }
        if (!roles.includes(req.user.role)) {
            (0, response_1.sendError)(res, `Access denied. Required roles: ${roles.join(', ')}`, 403);
            return;
        }
        next();
    };
};

exports.authorize = authorize;

// Convenience guards mapping to authorize for backward compatibility
exports.requireStudent = (0, exports.authorize)('student');
exports.requireInstructor = (0, exports.authorize)('instructor');
exports.requireCollege = exports.requireInstructor;
exports.requireAdmin = (0, exports.authorize)('admin');
exports.requireCompany = exports.requireAdmin;
exports.requireAdminOrInstructor = (0, exports.authorize)('admin', 'instructor');
exports.requireAdminOrCollege = exports.requireAdminOrInstructor;