from pydantic import BaseModel, Field
from typing import Optional

# Schema for the main AI Chat endpoint
class MultimodalInput(BaseModel):
    message_text: str = Field(..., description="The user's text input.")
    conversation_id: Optional[int] = Field(None, description="The ticketID/session ID for context.")
    attachment_id: Optional[int] = Field(None, description="ID of the uploaded file/attachment.")

# Schema for the AI response back to the frontend
class AIOutput(BaseModel):
    response_text: str
    action_taken: str = Field(..., description="e.g., 'RESPOND', 'TICKET_CREATED', 'REFERRAL_SUCCESS'")
    is_complete: bool = False # Flag if the conversation is considered finished