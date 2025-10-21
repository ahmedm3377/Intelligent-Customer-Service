from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import auth, tickets, ai_chat, manager, agent
from app.core.config import settings
from app.db.base import Base
from app.db.database import engine # Import engine to ensure DB setup

app = FastAPI(title="AI Customer Service Backend")

# CORS Configuration - Allow requests from any origin (Development only!)
# WARNING: In production, specify exact origins instead of using "*"
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allow all HTTP methods (GET, POST, PUT, DELETE, etc.)
    allow_headers=["*"],  # Allow all headers
)

# 1. Include Routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(tickets.router, prefix="/api/v1")
app.include_router(ai_chat.router, prefix="/api/v1")
app.include_router(manager.router, prefix="/api/v1")
app.include_router(agent.router, prefix="/api/v1")

# 2. Database Initialization (Create tables on startup for dev)
@app.on_event("startup")
def startup_db_init():
    # Only run this once, not every time in production
    Base.metadata.create_all(bind=engine)

@app.get("/")
def read_root():
    return {"message": "AI Customer Service API is running"}