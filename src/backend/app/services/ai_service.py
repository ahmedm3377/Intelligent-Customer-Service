from sqlalchemy.orm import Session
from app.schemas.ai_schemas import MultimodalInput, AIOutput
from app.models.sql_models import AIResponse
from app.ai.langgraph_flow import app_graph
from app.ai.tools import set_db_session
from langchain_core.messages import HumanMessage
from datetime import datetime

class AIService:
    def __init__(self, db: Session):
        self.db = db
        # Inject database session into tools
        set_db_session(db)

    def run_ai_conversation(self, customer_id: int, input_data: MultimodalInput) -> AIOutput:
        """
        Run the AI conversation workflow using LangGraph.
        
        Args:
            customer_id: The ID of the customer
            input_data: The multimodal input containing message text and optional attachment
            
        Returns:
            AIOutput containing the response text and action taken
        """
        # 1. Initialize input message
        message = HumanMessage(content=input_data.message_text)

        # 2. Setup initial state for LangGraph
        initial_state = {
            "messages": [message],
            "customer_id": customer_id,
            "intent": "",
            "ticket_details": {},
            "action_taken": ""
        }

        # 3. Invoke the LangGraph workflow
        try:
            final_state = app_graph.invoke(initial_state)
            
            # 4. Extract results from final state
            final_message = final_state["messages"][-1].content if final_state["messages"] else "No response generated"
            action_taken = final_state.get("action_taken", "RESPOND")
            
            # 5. Log the AI response if a ticket was involved
            if input_data.conversation_id:
                self.log_ai_response(
                    ticket_id=input_data.conversation_id,
                    generated_text=final_message,
                    confidence_score=0.85  # You can calculate this based on your logic
                )
            
            return AIOutput(
                response_text=final_message,
                action_taken=action_taken,
                is_complete=(action_taken in ["TICKET_CREATED", "REFERRAL_SUCCESS"])
            )
        except Exception as e:
            return AIOutput(
                response_text=f"I encountered an error: {str(e)}. Please try again or contact support.",
                action_taken="ERROR",
                is_complete=False
            )

    def log_ai_response(self, ticket_id: int, generated_text: str, confidence_score: float = 0.0) -> AIResponse:
        """
        Log an AI-generated response to the database.
        
        Args:
            ticket_id: The ID of the support ticket
            generated_text: The AI-generated response text
            confidence_score: Confidence score of the AI response (0.0 to 1.0)
            
        Returns:
            The created AIResponse record
        """
        ai_response = AIResponse(
            ticketID=ticket_id,
            generatedText=generated_text,
            confidenceScore=confidence_score,
            timestamp=datetime.utcnow()
        )
        
        self.db.add(ai_response)
        self.db.commit()
        self.db.refresh(ai_response)
        
        return ai_response