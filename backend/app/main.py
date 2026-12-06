from fastapi import FastAPI
from app.api.routes.documents import router as documents_router

app = FastAPI(title="RAIME AI Assistant")

app.include_router(documents_router)


@app.get("/")
def root():
    return {"message": "RAIME AI Assistant is running"}

