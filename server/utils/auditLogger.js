const AuditLog = require("../models/AuditLog");

const logAudit = async ({
    patient,
    actor,
    actorRole,
    action,
    shareAccess,
    medicalRecord,
    details,
    ipAddress
}) => {
    try {
        return await AuditLog.create({
            patient,
            actor,
            actorRole,
            action,
            shareAccess,
            medicalRecord,
            details,
            ipAddress
        });
    } catch (error) {
        console.error("Audit log write failed");
        return null;
    }
};

module.exports = { logAudit };
