from sqlalchemy import select

from app.core.database import SessionLocal
from app.models import Chunk, Document
from app.embeddings.embedding_service import generate_embedding

def retrieve_documents(
        query: str,
        limit: int = 5,
        max_distance: float = 0.8
):
    """Retrieve relevant document chunks for a query."""

    query_embedding = generate_embedding(query)

    with SessionLocal() as db:
        statement = (
            select(
                Chunk,
                Document.filename,
                Chunk.embedding.cosine_distance(query_embedding).label("distance")
            )
            .join(Document, Chunk.document_id == Document.id)
            .order_by("distance")
            .limit(limit)
        )

        results = db.execute(statement).all()

        return [
            {
                "chunk_id": chunk.id,
                "document_id": chunk.document_id,
                "filename": filename,
                "content": chunk.content,
                "distance": float(distance),
                "similarity": 1 - float(distance)
            }
            for chunk, filename, distance in results
            if distance <= max_distance
        ]
