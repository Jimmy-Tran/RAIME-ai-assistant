from fastapi import FastAPI

app = FastAPI(title="RAIME AI Assistant")

@app.get("/")
def root():
    return {"message": "Works"}