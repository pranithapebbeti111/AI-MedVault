const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const upload = require("../middleware/uploadMiddleware");
const { uploadRecord, getMyRecords, viewRecord, downloadRecord, deleteRecord } = require("../controllers/recordController");
const {
    createShareAccess,
    validateShareAccess,
    viewSharedRecord,
    revokeShareAccess,
    getMyShares
} = require("../controllers/shareController");
const {
    getMyAuditLogs,
    getMyActivity
} = require("../controllers/auditController");

// Patient-only route
router.get(
    "/patient",
    protect,
    authorizeRoles("patient"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Patient Dashboard"
        });
    }
);

// Doctor-only route
router.get(
    "/doctor",
    protect,
    authorizeRoles("doctor"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Doctor Dashboard"
        });
    }
);

// Lab-only route
router.get(
    "/lab",
    protect,
    authorizeRoles("lab"),
    (req, res) => {
        res.json({
            success: true,
            message: "Welcome to Lab Dashboard"
        });
    }
);
// Upload medical record (Patient only)
router.post(
    "/records/upload",
    protect,
    authorizeRoles("patient"),
    upload.single("file"),
    uploadRecord
);

// Get patient's own medical records (Patient only)
router.get(
    "/records",
    protect,
    authorizeRoles("patient"),
    getMyRecords
);

// View a specific medical record (Patient only)
router.get(
    "/records/:id/view",
    protect,
    authorizeRoles("patient"),
    viewRecord
);

// Download a specific medical record (Patient only)
router.get(
    "/records/:id/download",
    protect,
    authorizeRoles("patient"),
    downloadRecord
);

// Delete a specific medical record (Patient only)
router.delete(
    "/records/:id",
    protect,
    authorizeRoles("patient"),
    deleteRecord
);

// Create temporary sharing access (Patient)
router.post(
    "/share/create",
    protect,
    authorizeRoles("patient"),
    createShareAccess
);

// Validate QR token (Doctor)
router.post(
    "/share/validate",
    protect,
    authorizeRoles("doctor"),
    validateShareAccess
);

// View or download shared document (Doctor)
router.post(
    "/share/record/view",
    protect,
    authorizeRoles("doctor"),
    viewSharedRecord
);

// Revoke sharing access (Patient)
router.patch(
    "/share/revoke/:shareId",
    protect,
    authorizeRoles("patient"),
    revokeShareAccess
);

// Get sharing history (Patient)
router.get(
    "/share/my-shares",
    protect,
    authorizeRoles("patient"),
    getMyShares
);

// Patient audit history
router.get(
    "/audit/my-logs",
    protect,
    authorizeRoles("patient"),
    getMyAuditLogs
);

// Doctor activity history
router.get(
    "/audit/my-activity",
    protect,
    authorizeRoles("doctor"),
    getMyActivity
);
module.exports = router;