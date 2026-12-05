from app.ingestion.parser import (
    extract_text_from_pdf,
    extract_text_from_txt,
    extract_text_from_docx,
)
from app.ingestion.chunker import split_text_into_chunks
from app.embeddings.embedding_service import generate_embeddings
from app.core.database import SessionLocal
from app.models import Document, Chunk

def insert_document(filename: str, file_bytes: bytes):
    """
    :param filename:
    :param file_bytes:
    :return:
    """

    file_type = filename.rsplit(".", 1)[-1].lower()

    if file_type == "pdf":
        text = extract_text_from_pdf(file_bytes)
    elif file_type == "txt":
        text = extract_text_from_txt(file_bytes)
    elif file_type == "docx":
        text = extract_text_from_docx(file_bytes)
    else:
        raise ValueError(f"Unsupported file type: {file_type}")

    chunks = split_text_into_chunks(text)

    if not chunks:
        raise ValueError("No chunks created")

    embeddings = generate_embeddings(chunks)

    with SessionLocal() as db:
        try:
            document = Document(
                filename=filename,
                file_type=file_type
            )

            db.add(document)
            db.flush()

            chunk_records = [
                Chunk(
                    document_id=document.id,
                    content=chunk,
                    embedding=embedding
                )
                for chunk, embedding in zip(chunks, embeddings)
            ]

            db.add_all(chunk_records)
            db.commit()
            db.refresh(document)

            return {
                "document_id": document.id,
                "filename": document.filename,
                "chunks_created": len(chunks)
            }

        except Exception:
            db.rollback()
            raise
