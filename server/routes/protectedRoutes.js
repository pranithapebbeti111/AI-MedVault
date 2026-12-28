const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const upload = require("../middleware/uploadMiddleware");
const { uploadRecord, getMyRecords, viewRecord, downloadRecord, deleteRecord } = require("../controllers/recordController");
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

module.exports = router;