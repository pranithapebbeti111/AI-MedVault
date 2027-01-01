const fs = require("fs");
const MedicalRecord = require("../models/MedicalRecord");

const { decryptFile } = require("../utils/encryption");
const extractTextFromPDF = require("../utils/pdfExtractor");
const chunkText = require("../utils/textChunker");

const generateEmbeddings = require("./embeddingService");

const processMedicalDocument = async (recordId, patientId) => {
    try {
        // Step 1: Find the patient's medical record
        const record = await MedicalRecord.findOne({
            _id: recordId,
            patient: patientId
        });

        if (!record) {
            throw new Error("Medical record not found or access denied");
        }

        // Step 2: Read encrypted PDF
        const encryptedData = await fs.promises.readFile(
            record.storagePath
        );

        // Step 3: Decrypt PDF
        const decryptedData = decryptFile(
            encryptedData,
            record.encryption.iv,
            record.encryption.authTag
        );

        // Step 4: Extract PDF text
        const extractedText = await extractTextFromPDF(
            decryptedData
        );

        // Step 5: Divide extracted text into chunks
        const chunks = chunkText(extractedText, 500, 100);

        // Step 6: Generate embeddings for all chunks
        const embeddings = await generateEmbeddings(chunks);

        // Step 7: Return processed information
        return {
            recordId: record._id,
            title: record.title,
            documentType: record.documentType,
            extractedText,
            chunks,
            embeddings
        };

    } catch (error) {
        console.error(
            "Medical Document Processing Error:",
            error.message
        );

        throw error;
    }
};

module.exports = processMedicalDocument;