from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.rag.rag_service import generate_answer

router = APIRouter(
    prefix="/api/chat",
    tags=["Chat"]
)

class ChatRequest(BaseModel):
    message: str

@router.post("/")
def chat(request: ChatRequest):
    try:
        return generate_answer(query=request.message)
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )