from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer

app = FastAPI(title="AI-MedVault Embedding Service")

# Load the embedding model once when the service starts
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")


class EmbeddingRequest(BaseModel):
    texts: list[str]


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "AI-MedVault Embedding Service"
    }


@app.post("/embed")
def generate_embeddings(request: EmbeddingRequest):

    if not request.texts:
        raise HTTPException(
            status_code=400,
            detail="At least one text is required"
        )

    if any(not text.strip() for text in request.texts):
        raise HTTPException(
            status_code=400,
            detail="Empty text is not allowed"
        )

    try:
        embeddings = model.encode(
            request.texts,
            normalize_embeddings=True
        )

        return {
            "model": "all-MiniLM-L6-v2",
            "dimensions": int(embeddings.shape[1]),
            "embeddings": embeddings.tolist()
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Embedding generation failed"
        )