"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logAudit = void 0;
const database_1 = require("../config/database");
const logAudit = async (input) => {
    try {
        await database_1.prisma.auditLog.create({
            data: {
                user_id: input.userId || null,
                action: input.action,
                metadata: input.metadata || {},
                ip_address: input.ipAddress,
                user_agent: input.userAgent,
            },
        });
    }
    catch (err) {
        // Audit log failures should never crash the app
        console.error('[AuditLog] Failed to write audit log:', err);
    }
};
exports.logAudit = logAudit;
//# sourceMappingURL=auditService.js.map