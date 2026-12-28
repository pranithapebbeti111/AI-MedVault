const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const MedicalRecord = require("../models/MedicalRecord");
const { encryptFile, decryptFile } = require("../utils/encryption");

const uploadRecord = async (req, res) => {
    let filePath;

    try {
        // Check whether a file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload a PDF file"
            });
        }

        // Verify actual PDF signature
        if (req.file.buffer.subarray(0, 5).toString() !== "%PDF-") {
            return res.status(400).json({
                success: false,
                message: "Invalid PDF file"
            });
        }

        const { title, documentType } = req.body;

        if (!title || !documentType) {
            return res.status(400).json({
                success: false,
                message: "Title and document type are required"
            });
        }

        // Encrypt the PDF
        const {
            encryptedData,
            iv,
            authTag
        } = encryptFile(req.file.buffer);

        // Create private storage directory
        const uploadDir = path.join(__dirname, "../private_uploads");

        await fs.promises.mkdir(uploadDir, {
            recursive: true
        });

        // Generate a random filename
        const fileName = `${crypto.randomUUID()}.enc`;

        filePath = path.join(uploadDir, fileName);

        // Save encrypted file
        await fs.promises.writeFile(filePath, encryptedData);

        // Save metadata in MongoDB
        const record = await MedicalRecord.create({
            patient: req.user.id,
            uploadedBy: req.user.id,
            title,
            documentType,
            originalName: path.basename(req.file.originalname),
            mimeType: req.file.mimetype,
            fileSize: req.file.size,
            storagePath: filePath,
            encryption: {
                algorithm: "AES-256-GCM",
                iv,
                authTag
            }
        });

        res.status(201).json({
            success: true,
            message: "Medical record uploaded and encrypted successfully",
            record: {
                id: record._id,
                title: record.title,
                documentType: record.documentType,
                originalName: record.originalName,
                uploadedAt: record.createdAt
            }
        });

    } catch (error) {

        // Remove encrypted file if database saving fails
        if (filePath) {
            await fs.promises.unlink(filePath).catch(() => {});
        }

        console.error("Upload Error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to upload medical record"
        });
    }
};

const getMyRecords = async (req, res) => {
    try {
        const records = await MedicalRecord.find({
            patient: req.user.id
        }).select("-encryption -storagePath");

        res.status(200).json({
            success: true,
            count: records.length,
            records
        });

    } catch (error) {
        console.error("Fetch Records Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch medical records"
        });
    }
};

const viewRecord = async (req, res) => {
    try {
        const { id } = req.params;

        // Find the requested medical record
        const record = await MedicalRecord.findOne({
            _id: id,
            patient: req.user.id
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        // Read encrypted file
        const encryptedData = await fs.promises.readFile(
            record.storagePath
        );

        // Decrypt the file
        const decryptedData = decryptFile(
            encryptedData,
            record.encryption.iv,
            record.encryption.authTag
        );

        // Send original PDF to browser
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${record.originalName}"`
        );

        res.send(decryptedData);

    } catch (error) {
        console.error("View Record Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to decrypt or view medical record"
        });
    }
};

const downloadRecord = async (req, res) => {
    try {
        const record = await MedicalRecord.findOne({
            _id: req.params.id,
            patient: req.user.id
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        const encryptedData = await fs.promises.readFile(
            record.storagePath
        );

        const decryptedData = decryptFile(
            encryptedData,
            record.encryption.iv,
            record.encryption.authTag
        );

        const safeName = path.basename(record.originalName)
            .replace(/[\r\n"]/g, "_");

        res.setHeader("Content-Type", "application/pdf");

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${safeName}"`
        );

        res.setHeader("Cache-Control", "no-store");

        res.send(decryptedData);

    } catch (error) {
        console.error("Download Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to download medical record"
        });
    }
};

const deleteRecord = async (req, res) => {
    try {
        const record = await MedicalRecord.findOne({
            _id: req.params.id,
            patient: req.user.id
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Medical record not found"
            });
        }

        // Delete encrypted file
        try {
            await fs.promises.unlink(record.storagePath);
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }
        }

        // Delete MongoDB document
        await MedicalRecord.deleteOne({
            _id: record._id
        });

        res.status(200).json({
            success: true,
            message: "Medical record deleted successfully"
        });

    } catch (error) {
        console.error("Delete Record Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete medical record"
        });
    }
};
module.exports = { uploadRecord, getMyRecords, viewRecord, downloadRecord, deleteRecord };