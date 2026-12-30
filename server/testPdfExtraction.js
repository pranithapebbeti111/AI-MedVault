require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const processMedicalDocument = require("./services/medicalDocumentService");

const testExtraction = async () => {
    try {
        // Get IDs from command-line arguments
        const recordId = process.argv[2];
        const patientId = process.argv[3];

        if (!recordId || !patientId) {
            console.log(
                "Usage: node testPdfExtraction.js <recordId> <patientId>"
            );
            return;
        }

        await connectDB();

        console.log("\nProcessing medical document...\n");

        const result = await processMedicalDocument(
            recordId,
            patientId
        );

        console.log("PDF EXTRACTION SUCCESSFUL!");
        console.log("--------------------------------");
        console.log("Document:", result.title);
        console.log("Type:", result.documentType);
        console.log("Extracted characters:", result.extractedText.length);

        console.log("\nExtracted Text Preview:");
        console.log(result.extractedText.substring(0, 500));

    } catch (error) {
        console.error("\nTEST FAILED:", error.message);

    } finally {
        await mongoose.disconnect();
    }
};

testExtraction();