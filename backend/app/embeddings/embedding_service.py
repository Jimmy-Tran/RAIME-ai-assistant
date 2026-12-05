from openai import OpenAI
from app.core.config import settings

client = OpenAI(api_key=settings.OPENAI_API_KEY)

MODEL = "text-embedding-3-small"


def generate_embedding(text: str) -> list[float]:
    """Convert text into a numerical embedding."""

    response = client.embeddings.create(
        model=MODEL,
        input=text
    )

    return response.data[0].embedding


def generate_embeddings(texts: list[str]) -> list[list[float]]:
    """Generate embeddings for multiple text chunks."""

    if not texts:
        return []

    response = client.embeddings.create(
        model=MODEL,
        input=texts
    )

    return [item.embedding for item in response.data]
