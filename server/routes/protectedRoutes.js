const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const upload = require("../middleware/uploadMiddleware");
const { uploadRecord } = require("../controllers/recordController");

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
module.exports = router;