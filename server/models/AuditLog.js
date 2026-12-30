const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        actorRole: {
            type: String,
            enum: ["patient", "doctor", "lab"],
            required: true
        },
        action: {
            type: String,
            enum: [
                "SHARE_CREATED",
                "SHARE_VALIDATED",
                "DOCUMENT_VIEWED",
                "DOCUMENT_DOWNLOADED",
                "SHARE_REVOKED"
            ],
            required: true
        },
        shareAccess: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ShareAccess"
        },
        medicalRecord: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "MedicalRecord"
        },
        details: {
            type: String,
            required: true
        },
        ipAddress: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

auditLogSchema.index({ patient: 1, createdAt: -1 });
auditLogSchema.index({ actor: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);
