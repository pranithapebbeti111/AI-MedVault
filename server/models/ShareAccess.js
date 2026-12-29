const mongoose = require("mongoose");

const shareAccessSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        records: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "MedicalRecord",
                required: true
            }
        ],

        tokenHash: {
            type: String,
            required: true,
            unique: true
        },

        purpose: {
            type: String,
            default: "Medical consultation"
        },

        expiresAt: {
            type: Date,
            required: true
        },

        revoked: {
            type: Boolean,
            default: false
        },

        revokedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("ShareAccess", shareAccessSchema);