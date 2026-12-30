const { PDFParse } = require("pdf-parse");

const extractTextFromPDF = async (pdfBuffer) => {
    let parser;

    try {
        parser = new PDFParse({
            data: pdfBuffer
        });

        const result = await parser.getText();

        const extractedText = result.text
            .replace(/\s+/g, " ")
            .trim();

        if (!extractedText) {
            throw new Error(
                "No readable text found in the PDF."
            );
        }

        return extractedText;

    } catch (error) {
        console.error("PDF Extraction Error:", error.message);
        throw new Error("Failed to extract text from PDF.");

    } finally {
        if (parser) {
            await parser.destroy();
        }
    }
};

module.exports = extractTextFromPDF;