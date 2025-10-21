from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated, Dict, List
from operator import add
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI
import json

from app.core.config import settings
from app.ai.tools import create_support_ticket_tool

# Initialize OpenAI LLM
llm = ChatOpenAI(
    model=settings.LLM_MODEL,
    temperature=settings.LLM_TEMPERATURE,
    max_tokens=settings.LLM_MAX_TOKENS,
    openai_api_key=settings.OPENAI_API_KEY
)

# 1. Define the State
class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], add]
    customer_id: int
    intent: str
    ticket_details: Dict
    action_taken: str


# 2. Define the Nodes/Functions

def pre_process_input(state: AgentState) -> Dict:
    """Node for transcription/vision processing and intent classification using LLM."""
    # For now, we'll use a simple LLM call to classify intent
    # In production, you'd process attachments here (audio/image → text)
    
    last_message = state["messages"][-1].content if state["messages"] else ""
    
    # Use LLM for intent classification
    intent_prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an intent classification AI. Classify the user's intent from their message.

Options:
- TICKET: User wants to create a support ticket or report an issue
- APPOINTMENT: User wants to book an appointment
- HUMAN: User explicitly asks to speak with a human agent
- CHAT: General conversation or questions

Respond with ONLY one word: TICKET, APPOINTMENT, HUMAN, or CHAT"""),
        ("human", "{message}")
    ])
    
    try:
        # Use the LLM to classify intent
        chain = intent_prompt | llm
        response = chain.invoke({"message": last_message})
        intent = response.content.strip().upper()
        
        # Validate the intent
        valid_intents = ["TICKET", "APPOINTMENT", "HUMAN", "CHAT"]
        if intent not in valid_intents:
            # Fallback to keyword-based classification
            intent = _fallback_intent_classification(last_message)
    except Exception as e:
        print(f"LLM intent classification error: {e}")
        # Fallback to keyword-based classification
        intent = _fallback_intent_classification(last_message)
    
    return {"intent": intent}


def _fallback_intent_classification(message: str) -> str:
    """Fallback keyword-based intent classification."""
    lower_msg = message.lower()
    if any(word in lower_msg for word in ["issue", "problem", "bug", "broken", "not working", "ticket"]):
        return "TICKET"
    elif any(word in lower_msg for word in ["human", "agent", "person", "speak to"]):
        return "HUMAN"
    elif any(word in lower_msg for word in ["appointment", "schedule", "book", "meeting"]):
        return "APPOINTMENT"
    else:
        return "CHAT"


def goal_classifier(state: AgentState) -> Dict:
    """Alternative name for pre_process_input - classifies the goal/intent."""
    return pre_process_input(state)


def ticket_creation_agent(state: AgentState) -> Dict:
    """Agent node that extracts ticket details using LLM and creates a ticket."""
    messages = state["messages"]
    customer_id = state["customer_id"]
    
    # Extract issue description from conversation
    conversation_text = "\n".join([msg.content for msg in messages if isinstance(msg, HumanMessage)])
    
    # Use LLM to extract structured ticket information
    extraction_prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a support ticket assistant. Extract key information from the user's message to create a support ticket.

Analyze the user's issue and provide:
1. A clear, concise description (1-2 sentences)
2. Priority level (Low, Medium, High, Critical)

Format your response as JSON:
{{
    "description": "clear description of the issue",
    "priority": "Medium"
}}"""),
        ("human", "{conversation}")
    ])
    
    try:
        # Use LLM to extract ticket details
        chain = extraction_prompt | llm
        response = chain.invoke({"conversation": conversation_text})
        
        # Parse the LLM response
        try:
            ticket_details = json.loads(response.content)
        except json.JSONDecodeError:
            # Fallback if LLM doesn't return valid JSON
            ticket_details = {
                "description": conversation_text[:200],
                "priority": "Medium"
            }
        
        # Call the tool to create ticket
        result = create_support_ticket_tool.invoke({
            "customer_id": customer_id,
            "description": ticket_details["description"],
            "priority": ticket_details.get("priority", "Medium")
        })
        
        # Generate a natural response using LLM
        response_prompt = ChatPromptTemplate.from_messages([
            ("system", "You are a helpful support assistant. Generate a friendly confirmation message for the user."),
            ("human", "A support ticket has been created with the following result: {result}\n\nGenerate a brief, friendly confirmation message.")
        ])
        
        response_chain = response_prompt | llm
        response_message = response_chain.invoke({"result": result})
        response_text = response_message.content
        action = "TICKET_CREATED"
        
    except Exception as e:
        response_text = f"I encountered an error creating the ticket: {str(e)}. Please try again or contact support."
        action = "ERROR"
        ticket_details = {}
    
    return {
        "messages": [AIMessage(content=response_text)],
        "ticket_details": ticket_details,
        "action_taken": action
    }


def general_chat_node(state: AgentState) -> Dict:
    """Handle general conversation using LLM."""
    messages = state["messages"]
    
    # Build conversation history
    conversation_history = "\n".join([
        f"{'User' if isinstance(msg, HumanMessage) else 'Assistant'}: {msg.content}"
        for msg in messages
    ])
    
    # Use LLM for natural conversation
    chat_prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a friendly and helpful customer support AI assistant. 
        
Your capabilities:
- Answer general questions about products and services
- Help users create support tickets for issues
- Connect users with human agents when needed
- Provide helpful information and guidance

Be conversational, empathetic, and professional. If you don't know something, be honest and offer to connect the user with a human agent."""),
        ("human", "{conversation}")
    ])
    
    try:
        chain = chat_prompt | llm
        response = chain.invoke({"conversation": conversation_history})
        response_text = response.content
    except Exception as e:
        print(f"LLM chat error: {e}")
        # Fallback response
        last_message = messages[-1].content if messages else ""
        response_text = f"I understand you said: '{last_message}'. How can I help you today? I can help you create support tickets, answer questions, or connect you with a human agent."
    
    return {
        "messages": [AIMessage(content=response_text)],
        "action_taken": "RESPOND"
    }


def refer_to_human_node(state: AgentState) -> Dict:
    """Refer to human agent."""
    response = "I'll connect you with a human support agent right away. Please hold for a moment."
    
    return {
        "messages": [AIMessage(content=response)],
        "action_taken": "REFERRAL_SUCCESS"
    }


def route_intent(state: AgentState) -> str:
    """Conditional edge based on the classified intent."""
    intent = state.get("intent", "CHAT")
    
    if intent == "TICKET":
        return "ticket_creator"
    elif intent == "HUMAN":
        return "refer_to_human"
    elif intent == "APPOINTMENT":
        return "general_chat"  # For now, treat appointments as general chat
    else:
        return "general_chat"


# 4. Build the Graph
workflow = StateGraph(AgentState)

# Add nodes
workflow.add_node("pre_process", pre_process_input)
workflow.add_node("ticket_creator", ticket_creation_agent)
workflow.add_node("general_chat", general_chat_node)
workflow.add_node("refer_to_human", refer_to_human_node)

# Set entry point
workflow.set_entry_point("pre_process")

# Conditional routing from pre_process based on intent
workflow.add_conditional_edges(
    "pre_process",
    route_intent,
    {
        "ticket_creator": "ticket_creator",
        "refer_to_human": "refer_to_human",
        "general_chat": "general_chat",
    }
)

# All paths lead to END
workflow.add_edge("ticket_creator", END)
workflow.add_edge("general_chat", END)
workflow.add_edge("refer_to_human", END)

# Compile the graph
app_graph = workflow.compile()