from sqlalchemy import select
from app.core.database import SessionLocal
from app.models import Chunk
from app.embeddings.embedding_service import generate_embedding


def search_similar_chunks(query: str, limit: int = 5):
    """Find the most relevant document chunks for a query."""

    query_embedding = generate_embedding(query)
    with SessionLocal() as db:
        statement = (
            select(
                Chunk,
                Chunk.embedding.cosine_distance(query_embedding).label("distance")
            )
            .order_by("distance")
            .limit(limit)
        )

        results = db.execute(statement).all()

        return [
            {
                "chunk_id": chunk.id,
                "document_id": chunk.document_id,
                "content": chunk.content,
                "similarity": 1 - float(distance)
            }
            for chunk, distance in results
        ]