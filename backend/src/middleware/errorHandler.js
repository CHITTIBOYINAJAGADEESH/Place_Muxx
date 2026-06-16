"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notFoundHandler = exports.errorHandler = void 0;
const response_1 = require("../utils/response");
const errorHandler = (err, _req, res, _next) => {
    console.error('[Error]', err.message, err.stack);
    if (err.name === 'ZodError') {
        (0, response_1.sendError)(res, 'Validation error', 422, err);
        return;
    }
    (0, response_1.sendError)(res, err.message || 'Internal server error', 500);
};
exports.errorHandler = errorHandler;
const notFoundHandler = (_req, res) => {
    (0, response_1.sendError)(res, 'Route not found', 404);
};
exports.notFoundHandler = notFoundHandler;
//# sourceMappingURL=errorHandler.js.map