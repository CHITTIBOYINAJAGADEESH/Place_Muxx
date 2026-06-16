"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jwtService_1 = require("../services/jwtService");
const response_1 = require("../utils/response");
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        (0, response_1.sendError)(res, 'No token provided', 401);
        return;
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = (0, jwtService_1.verifyAccessToken)(token);
        req.user = decoded;
        next();
    }
    catch {
        (0, response_1.sendError)(res, 'Invalid or expired token', 401);
    }
};
exports.authenticate = authenticate;
//# sourceMappingURL=authMiddleware.js.map