const fs = require("fs");
const MedicalRecord = require("../models/MedicalRecord");

const { decryptFile } = require("../utils/encryption");
const extractTextFromPDF = require("../utils/pdfExtractor");

const processMedicalDocument = async (recordId, patientId) => {
    try {
        // 1. Verify record ownership
        const record = await MedicalRecord.findOne({
            _id: recordId,
            patient: patientId
        });

        if (!record) {
            throw new Error("Medical record not found or access denied");
        }

        // 2. Read encrypted PDF
        const encryptedData = await fs.promises.readFile(
            record.storagePath
        );

        // 3. Decrypt PDF in memory
        const decryptedData = decryptFile(
            encryptedData,
            record.encryption.iv,
            record.encryption.authTag
        );

        // 4. Extract PDF text
        const extractedText = await extractTextFromPDF(
            decryptedData
        );

        // 5. Return extracted information internally
        return {
            recordId: record._id,
            title: record.title,
            documentType: record.documentType,
            extractedText
        };

    } catch (error) {
        console.error("Medical Document Processing Error:", error.message);
        throw error;
    }
};

module.exports = processMedicalDocument;