const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const MedicalRecord = require("../models/MedicalRecord");
const { encryptFile } = require("../utils/encryption");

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

module.exports = { uploadRecord };