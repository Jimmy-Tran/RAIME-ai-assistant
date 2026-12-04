from fastapi import FastAPI
from sqlalchemy import text

from app.core.database import engine

app = FastAPI(title="RAIME AI Assistant")


@app.get("/")
def root():
    return {"message": "RAIME AI Assistant is running"}


@app.get("/db-test")
def database_test():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT version()"))
        return {"database": result.scalar()}