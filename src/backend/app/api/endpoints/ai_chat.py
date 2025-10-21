from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_db_session, get_current_customer_id
from app.schemas.ai_schemas import MultimodalInput, AIOutput
from app.services.ai_service import AIService

router = APIRouter(prefix="/ai", tags=["AI Chat"])

@router.post("/chat", response_model=AIOutput)
async def handle_ai_chat(
    input_data: MultimodalInput,
    customer_id: int = Depends(get_current_customer_id),
    db: Session = Depends(get_db_session)
):
    """
    Primary endpoint for multimodal conversation.
    Triggers the LangGraph workflow for intent classification and action execution 
    (ticket creation, appointment booking, or human referral).
    """
    try:
        ai_service = AIService(db)
        # The service runs the LangGraph, handles pre-processing, 
        # intent classification, and tool execution.
        # Note: log_ai_response is now called inside run_ai_conversation
        response = ai_service.run_ai_conversation(customer_id, input_data)
        
        return response
    except Exception as e:
        # Log the error with LangSmith and return a general error to the user
        print(f"AI Chat Error: {e}") # Replace with a proper logger
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An internal error occurred during AI processing."
        )