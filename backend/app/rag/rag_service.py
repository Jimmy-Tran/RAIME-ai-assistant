from openai import OpenAI

from app.core.config import settings
from app.retrieval.retriever import retrieve_documents

client = OpenAI(api_key=settings.OPENAI_API_KEY)

MODEL = "gpt-4o-mini"

def generate_answer(query: str, limit: int = 5):
    retrieved_chunks = retrieve_documents(
        query=query,
        limit=limit
    )

    if not retrieved_chunks:
        return {
            "answer": "I couldn't find relevant information in your documents.",
            "sources": []
        }

    context = "\n\n".join(
        f"Source: {chunk['filename']}\n{chunk['content']}"
        for chunk in retrieved_chunks
    )

    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are RAIME, a personal knowledge assistant. "
                    "Answer questions using only the provided context. "
                    "If the answer is not available in the context, "
                    "say that you don't know. "
                    "Do not invent information."
                )
            },
            {
                "role": "user",
                "content": f"""
                Context:
                {context}

                Question:
                {query}
                """
            }
        ]
    )

    answer = response.choices[0].message.content

    sources = [
        {
            "filename": chunk["filename"],
            "chunk_id": chunk["chunk_id"],
            "similarity": chunk["similarity"]
        }
        for chunk in retrieved_chunks
    ]

    return {
        "answer": answer,
        "sources": sources
    }