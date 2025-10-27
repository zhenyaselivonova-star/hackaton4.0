import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from app.database import engine, Base, get_db
from app import models
from routes import auth, uploads, search, maps, admin
from celery import Celery
from dotenv import load_dotenv

load_dotenv()

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Building Detection API",
    description="API для распознавания зданий, геокоординат и адресов",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(uploads.router, prefix="/uploads", tags=["uploads"])
app.include_router(search.router, prefix="/search", tags=["search"])
app.include_router(maps.router, prefix="/maps", tags=["maps"])
app.include_router(admin.router, prefix="/admin", tags=["admin"])

# Celery
celery = Celery(__name__,
               broker=os.getenv("CELERY_BROKER_URL"),
               backend=os.getenv("CELERY_RESULT_BACKEND"))

@app.get("/")
def root():
    return {"message": "API ready. Docs: /docs"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)