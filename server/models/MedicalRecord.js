const mongoose = require("mongoose");

const medicalRecordSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true
        },

        documentType: {
            type: String,
            enum: [
                "Lab Report",
                "Prescription",
                "Scan Report",
                "Discharge Summary",
                "Other"
            ],
            required: true
        },

        originalName: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        storagePath: {
            type: String,
            required: true
        },

        encryption: {
            algorithm: {
                type: String,
                default: "AES-256-GCM"
            },

            iv: String,
            authTag: String
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model(
    "MedicalRecord",
    medicalRecordSchema
);