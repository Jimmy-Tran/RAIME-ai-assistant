from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models import Document, Chunk

from app.core.database import SessionLocal

from app.ingestion.pipeline import insert_document

router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)

@router.post("/upload")
def upload_document(file: UploadFile = File(...)):
    """
    Upload a document and process it.
    :param file: The uploaded file.
    :return: A dictionary containing the document ID and filename.
    """
    try:
        file_bytes = file.file.read()
        result = insert_document(
            filename=file.filename,
            file_bytes=file_bytes
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="An error occurred while processing the document.")

    finally:
        file.file.close()

@router.get("/")
def list_documents():
    """
    List all documents in the database.
    :return: A list of documents with their IDs and filenames, file type and upload date.
    """
    print("SessionLocal:", SessionLocal)
    with SessionLocal() as db:
        documents = db.query(Document).order_by(
            Document.uploaded_at.desc()
        ).all()

        return [
            {
                "id": document.id,
                "filename": document.filename,
                "file_type": document.file_type,
                "uploaded_at": document.uploaded_at
            }
            for document in documents
        ]

@router.get("/{document_id}")
def get_document(document_id: int):
    """
    Get a document by its ID.
    :param document_id: The ID of the document to retrieve.
    :return: A dictionary containing the document's details.
    """
    with SessionLocal() as db:
        document = db.query(Document).filter(Document.id == document_id).first()
        if not document:
            raise HTTPException(status_code=404, detail="Document not found")

        return {
            "id": document.id,
            "filename": document.filename,
            "file_type": document.file_type,
            "uploaded_at": document.uploaded_at
        }

@router.delete("/{document_id}")
def delete_document(document_id: int):
    """
    :param document_id:
    :return:
    """
    with SessionLocal() as db:
        document = db.query(Document).filter(
            Document.id == document_id
        ).first()

        if document is None:
            raise HTTPException(
                status_code=404,
                detail="Document not found"
            )

        db.query(Chunk).filter(
            Chunk.document_id == document_id
        ).delete(synchronize_session=False)

        db.delete(document)
        db.commit()

        return {
            "message": "Document deleted successfully",
            "document_id": document_id
        }