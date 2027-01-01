const generateEmbeddings = require("./services/embeddingService");

const testEmbedding = async () => {
    try {
        const texts = [
            "Hemoglobin level is 14.5 g/dL.",
            "The patient has elevated blood sugar."
        ];

        console.log("Generating embeddings...");

        const embeddings = await generateEmbeddings(texts);

        console.log("SUCCESS!");

        console.log("Number of embeddings:", embeddings.length);

        console.log(
            "Dimensions of first embedding:",
            embeddings[0].length
        );

        console.log(
            "First 5 values:",
            embeddings[0].slice(0, 5)
        );

    } catch (error) {
        console.error("Test failed:", error.message);
    }
};

testEmbedding();