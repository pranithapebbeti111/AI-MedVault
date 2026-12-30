const crypto = require("crypto");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const ShareAccess = require("../models/ShareAccess");
const MedicalRecord = require("../models/MedicalRecord");

const { decryptFile } = require("../utils/encryption");
const { logAudit } = require("../utils/auditLogger");

// Helper: Find an active sharing permission using the QR token
const findActiveShare = async (shareToken) => {
    if (
        !shareToken ||
        typeof shareToken !== "string" ||
        !/^[a-f0-9]{64}$/i.test(shareToken)
    ) {
        return null;
    }

    const tokenHash = crypto
        .createHash("sha256")
        .update(shareToken)
        .digest("hex");

    return await ShareAccess.findOne({
        tokenHash,
        revoked: false,
        expiresAt: { $gt: new Date() }
    });
};


// 1. Create temporary sharing access
const createShareAccess = async (req, res) => {
    try {
        const { records, durationMinutes, purpose } = req.body;

        if (!Array.isArray(records) || records.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please select at least one medical record"
            });
        }

        const allowedDurations = [15, 60, 1440];

        if (!allowedDurations.includes(Number(durationMinutes))) {
            return res.status(400).json({
                success: false,
                message: "Invalid sharing duration"
            });
        }

        const validIds = records.every(id =>
            mongoose.Types.ObjectId.isValid(id)
        );

        if (!validIds) {
            return res.status(400).json({
                success: false,
                message: "Invalid medical record ID"
            });
        }

        const uniqueRecords = [...new Set(records)];

        const patientRecords = await MedicalRecord.find({
            _id: { $in: uniqueRecords },
            patient: req.user.id
        }).select("_id");

        if (patientRecords.length !== uniqueRecords.length) {
            return res.status(403).json({
                success: false,
                message: "One or more records do not belong to you"
            });
        }

        const shareToken = crypto.randomBytes(32).toString("hex");

        const tokenHash = crypto
            .createHash("sha256")
            .update(shareToken)
            .digest("hex");

        const expiresAt = new Date(
            Date.now() + Number(durationMinutes) * 60 * 1000
        );

        const shareAccess = await ShareAccess.create({
            patient: req.user.id,
            records: uniqueRecords,
            tokenHash,
            purpose: purpose || "Medical consultation",
            expiresAt
        });

        await logAudit({
            patient: req.user.id,
            actor: req.user.id,
            actorRole: req.user.role,
            action: "SHARE_CREATED",
            shareAccess: shareAccess._id,
            details: `Created sharing access for ${uniqueRecords.length} record(s) for ${Number(durationMinutes)} minute(s).`,
            ipAddress: req.ip
        });

        res.status(201).json({
            success: true,
            message: "Temporary sharing access created successfully",
            shareId: shareAccess._id,
            shareToken,
            expiresAt
        });

    } catch (error) {
        console.error("Create Share Access Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create sharing access"
        });
    }
};


// 2. Validate QR sharing token
const validateShareAccess = async (req, res) => {
    try {
        const { shareToken } = req.body;

        const shareAccess = await findActiveShare(shareToken);

        if (!shareAccess) {
            return res.status(403).json({
                success: false,
                message: "Sharing link is invalid, expired or revoked"
            });
        }

        const patientId = shareAccess.patient;
        await shareAccess.populate("patient", "name email");

        await shareAccess.populate(
            "records",
            "title documentType originalName fileSize createdAt"
        );

        await logAudit({
            patient: patientId,
            actor: req.user.id,
            actorRole: req.user.role,
            action: "SHARE_VALIDATED",
            shareAccess: shareAccess._id,
            details: "Validated temporary sharing access.",
            ipAddress: req.ip
        });

        res.status(200).json({
            success: true,
            message: "Sharing access verified successfully",
            shareId: shareAccess._id,
            patient: shareAccess.patient,
            purpose: shareAccess.purpose,
            expiresAt: shareAccess.expiresAt,
            records: shareAccess.records
        });

    } catch (error) {
        console.error("Validate Share Access Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to validate sharing access"
        });
    }
};


// 3. View a shared medical record (Doctor only)
const viewSharedRecord = async (req, res) => {
    try {
        const { shareToken, recordId, disposition } = req.body;

        if (!mongoose.Types.ObjectId.isValid(recordId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid medical record ID"
            });
        }

        // Revalidate sharing permission on EVERY document request
        const shareAccess = await findActiveShare(shareToken);

        if (!shareAccess) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Sharing permission is invalid, expired or revoked."
            });
        }

        // Check whether this record was actually shared
        const recordIsShared = shareAccess.records.some(
            id => id.toString() === recordId
        );

        if (!recordIsShared) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this record"
            });
        }

        // Verify that the record belongs to the patient
        const record = await MedicalRecord.findOne({
            _id: recordId,
            patient: shareAccess.patient
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        // Read encrypted document
        const encryptedData = await fs.promises.readFile(
            record.storagePath
        );

        // Decrypt document
        const decryptedData = decryptFile(
            encryptedData,
            record.encryption.iv,
            record.encryption.authTag
        );

        const isDownload = disposition === "attachment";
        await logAudit({
            patient: shareAccess.patient,
            actor: req.user.id,
            actorRole: req.user.role,
            action: isDownload ? "DOCUMENT_DOWNLOADED" : "DOCUMENT_VIEWED",
            shareAccess: shareAccess._id,
            medicalRecord: record._id,
            details: isDownload
                ? "Downloaded a shared medical document."
                : "Viewed a shared medical document.",
            ipAddress: req.ip
        });

        const safeName = path.basename(record.originalName)
            .replace(/[\r\n"]/g, "_");

        // Send PDF
        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `${isDownload ? "attachment" : "inline"}; filename="${safeName}"`
        );

        res.setHeader("Cache-Control", "no-store, private");

        res.send(decryptedData);

    } catch (error) {
        console.error("View Shared Record Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to access shared medical record"
        });
    }
};


// 4. Revoke sharing access
const revokeShareAccess = async (req, res) => {
    try {
        const { shareId } = req.params;

        const shareAccess = await ShareAccess.findOne({
            _id: shareId,
            patient: req.user.id,
            revoked: false
        });

        if (!shareAccess) {
            return res.status(404).json({
                success: false,
                message: "Active sharing permission not found"
            });
        }

        shareAccess.revoked = true;
        shareAccess.revokedAt = new Date();

        await shareAccess.save();

        await logAudit({
            patient: req.user.id,
            actor: req.user.id,
            actorRole: req.user.role,
            action: "SHARE_REVOKED",
            shareAccess: shareAccess._id,
            details: "Revoked temporary sharing access.",
            ipAddress: req.ip
        });

        res.status(200).json({
            success: true,
            message: "Sharing access revoked successfully"
        });

    } catch (error) {
        console.error("Revoke Share Access Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to revoke sharing access"
        });
    }
};


// 5. Get patient's sharing history
const getMyShares = async (req, res) => {
    try {
        const shares = await ShareAccess.find({
            patient: req.user.id
        })
            .populate("records", "title documentType originalName")
            .sort({ createdAt: -1 });

        const formattedShares = shares.map(share => {
            let status = "Active";

            if (share.revoked) {
                status = "Revoked";
            } else if (share.expiresAt <= new Date()) {
                status = "Expired";
            }

            return {
                _id: share._id,
                records: share.records,
                purpose: share.purpose,
                createdAt: share.createdAt,
                expiresAt: share.expiresAt,
                revokedAt: share.revokedAt,
                status
            };
        });

        res.status(200).json({
            success: true,
            shares: formattedShares
        });

    } catch (error) {
        console.error("Get My Shares Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch sharing permissions"
        });
    }
};


module.exports = {
    createShareAccess,
    validateShareAccess,
    viewSharedRecord,
    revokeShareAccess,
    getMyShares
};