from fastapi import FastAPI

from app.api.routes.documents import router as documents_router
from app.api.routes.chat import router as chat_router

app = FastAPI(title="RAIME AI Assistant")

app.include_router(documents_router)
app.include_router(chat_router)