const generateEmbeddings = async (texts) => {
    try {
        if (!Array.isArray(texts) || texts.length === 0) {
            throw new Error("Valid text array is required");
        }

        const response = await fetch(
            "http://127.0.0.1:8000/embed",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ texts })
            }
        );

        if (!response.ok) {
            const errorData = await response.json();

            throw new Error(
                errorData.detail || "Embedding generation failed"
            );
        }

        const data = await response.json();

        return data.embeddings;

    } catch (error) {
        console.error(
            "Embedding Service Error:",
            error.message
        );

        throw error;
    }
};

module.exports = generateEmbeddings;