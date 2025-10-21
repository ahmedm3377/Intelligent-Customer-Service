# OpenAI LLM Integration Guide

## Overview

This guide explains how OpenAI's language models are integrated into the LangGraph-based AI conversation system.

---

## Architecture

```
Customer Input → LangGraph Workflow → OpenAI LLM → Response
                      ↓
                 Intent Classification
                      ↓
              ┌───────┴───────┐
              ↓               ↓
         Ticket Agent    General Chat
              ↓               ↓
         Create Ticket   Natural Response
```

---

## 1. Configuration Setup

### Environment Variables

Add these to your `.env` file:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-your-actual-api-key-here

# LLM Model Settings
LLM_MODEL=gpt-3.5-turbo          # or gpt-4, gpt-4-turbo
LLM_TEMPERATURE=0.7              # 0.0-1.0 (lower = more deterministic)
LLM_MAX_TOKENS=1000              # Maximum tokens in response

# Optional: LangSmith for monitoring
LANGSMITH_API_KEY=your-langsmith-key
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=shopease-support
```

### Config File (`app/core/config.py`)

```python
class Settings(BaseSettings):
    # AI Settings
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    
    # LLM Model Settings
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-3.5-turbo")
    LLM_TEMPERATURE: float = float(os.getenv("LLM_TEMPERATURE", "0.7"))
    LLM_MAX_TOKENS: int = int(os.getenv("LLM_MAX_TOKENS", "1000"))
```

---

## 2. LLM Initialization

### Location: `app/ai/langgraph_flow.py`

```python
from langchain_openai import ChatOpenAI
from app.core.config import settings

# Initialize OpenAI LLM (at module level)
llm = ChatOpenAI(
    model=settings.LLM_MODEL,
    temperature=settings.LLM_TEMPERATURE,
    max_tokens=settings.LLM_MAX_TOKENS,
    openai_api_key=settings.OPENAI_API_KEY
)
```

**Why at module level?**
- Single LLM instance shared across all nodes
- More efficient (reuses connection)
- Consistent settings throughout workflow

---

## 3. LLM Usage in Workflow Nodes

### A. Intent Classification (`pre_process_input`)

**Purpose:** Classify user's intent from their message

```python
def pre_process_input(state: AgentState) -> Dict:
    """Use LLM to classify user intent."""
    
    intent_prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an intent classification AI.
        
Options: TICKET, APPOINTMENT, HUMAN, CHAT

Respond with ONLY one word."""),
        ("human", "{message}")
    ])
    
    chain = intent_prompt | llm
    response = chain.invoke({"message": last_message})
    intent = response.content.strip().upper()
    
    return {"intent": intent}
```

**LLM Benefits:**
- ✅ Better understanding of nuanced requests
- ✅ Handles typos and informal language
- ✅ Context-aware classification

---

### B. Ticket Creation (`ticket_creation_agent`)

**Purpose:** Extract structured ticket information from conversation

```python
def ticket_creation_agent(state: AgentState) -> Dict:
    """Use LLM to extract ticket details."""
    
    extraction_prompt = ChatPromptTemplate.from_messages([
        ("system", """Extract ticket information from the user's message.

Format as JSON:
{
    "description": "clear description",
    "priority": "Low|Medium|High|Critical"
}"""),
        ("human", "{conversation}")
    ])
    
    chain = extraction_prompt | llm
    response = chain.invoke({"conversation": conversation_text})
    ticket_details = json.loads(response.content)
    
    # Create ticket using extracted details
    result = create_support_ticket_tool.invoke({
        "customer_id": customer_id,
        "description": ticket_details["description"],
        "priority": ticket_details["priority"]
    })
    
    # Generate natural confirmation message
    response_prompt = ChatPromptTemplate.from_messages([
        ("system", "Generate a friendly confirmation message."),
        ("human", "Ticket created: {result}")
    ])
    
    response_chain = response_prompt | llm
    confirmation = response_chain.invoke({"result": result})
    
    return {
        "messages": [AIMessage(content=confirmation.content)],
        "action_taken": "TICKET_CREATED"
    }
```

**LLM Benefits:**
- ✅ Extracts structured data from unstructured text
- ✅ Determines priority based on urgency indicators
- ✅ Generates natural, context-aware responses

---

### C. General Chat (`general_chat_node`)

**Purpose:** Handle open-ended conversations

```python
def general_chat_node(state: AgentState) -> Dict:
    """Use LLM for natural conversation."""
    
    chat_prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a friendly customer support AI assistant.

Capabilities:
- Answer questions about products/services
- Help create support tickets
- Connect users with human agents
- Provide helpful guidance

Be conversational, empathetic, and professional."""),
        ("human", "{conversation}")
    ])
    
    chain = chat_prompt | llm
    response = chain.invoke({"conversation": conversation_history})
    
    return {
        "messages": [AIMessage(content=response.content)],
        "action_taken": "RESPOND"
    }
```

**LLM Benefits:**
- ✅ Natural, human-like conversations
- ✅ Context awareness across multiple messages
- ✅ Appropriate tone and empathy

---

## 4. LangChain Integration Patterns

### A. Basic Chain Pattern

```python
from langchain_core.prompts import ChatPromptTemplate

# 1. Create prompt template
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful assistant."),
    ("human", "{input}")
])

# 2. Create chain using pipe operator
chain = prompt | llm

# 3. Invoke chain
response = chain.invoke({"input": "Hello!"})
print(response.content)
```

### B. Chain with Output Parser

```python
from langchain_core.output_parsers import StrOutputParser

chain = prompt | llm | StrOutputParser()
response = chain.invoke({"input": "Hello!"})
# response is now a string, not a message object
```

### C. Chain with JSON Output

```python
from langchain_core.output_parsers import JsonOutputParser

prompt = ChatPromptTemplate.from_messages([
    ("system", "Return your answer as JSON: {format_instructions}"),
    ("human", "{input}")
])

parser = JsonOutputParser()
chain = prompt | llm | parser

response = chain.invoke({
    "input": "Extract name and age from: John is 30 years old",
    "format_instructions": parser.get_format_instructions()
})
# response is a dict
```

---

## 5. Error Handling & Fallbacks

### Fallback Pattern

```python
def pre_process_input(state: AgentState) -> Dict:
    try:
        # Try LLM classification
        chain = intent_prompt | llm
        response = chain.invoke({"message": last_message})
        intent = response.content.strip().upper()
        
        # Validate
        if intent not in ["TICKET", "APPOINTMENT", "HUMAN", "CHAT"]:
            raise ValueError("Invalid intent")
            
    except Exception as e:
        print(f"LLM error: {e}")
        # Fallback to keyword-based classification
        intent = _fallback_intent_classification(last_message)
    
    return {"intent": intent}
```

### Why Fallbacks?

- 🛡️ **Resilience:** System works even if LLM fails
- ⚡ **Speed:** Quick fallback for simple cases
- 💰 **Cost:** Reduces API costs for obvious cases

---

## 6. Cost Optimization

### Token Usage Strategies

```python
# Strategy 1: Limit max_tokens
llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    max_tokens=500  # Shorter responses = lower cost
)

# Strategy 2: Use cheaper model for simple tasks
cheap_llm = ChatOpenAI(model="gpt-3.5-turbo")  # $0.002/1K tokens
expensive_llm = ChatOpenAI(model="gpt-4")       # $0.03/1K tokens

# Use cheap_llm for intent classification
# Use expensive_llm for complex reasoning

# Strategy 3: Cache responses
from langchain.cache import InMemoryCache
import langchain
langchain.llm_cache = InMemoryCache()
```

### Token Calculation

```python
import tiktoken

def count_tokens(text: str, model: str = "gpt-3.5-turbo") -> int:
    encoding = tiktoken.encoding_for_model(model)
    return len(encoding.encode(text))

# Example
message = "Create a support ticket for login issues"
tokens = count_tokens(message)
print(f"Tokens: {tokens}")  # ~10 tokens
```

---

## 7. Monitoring & Debugging

### LangSmith Integration

```python
# In your .env file
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=shopease-support
LANGSMITH_API_KEY=your-key

# Automatic tracing - no code changes needed!
# View traces at: https://smith.langchain.com
```

### Local Debugging

```python
# Enable debug logging
import logging
logging.basicConfig(level=logging.DEBUG)

# Print LLM calls
from langchain.globals import set_debug
set_debug(True)

# Now all LLM calls will be printed
chain = prompt | llm
response = chain.invoke({"input": "test"})
```

### Custom Callbacks

```python
from langchain.callbacks.base import BaseCallbackHandler

class CustomCallback(BaseCallbackHandler):
    def on_llm_start(self, serialized, prompts, **kwargs):
        print(f"LLM started with prompts: {prompts}")
    
    def on_llm_end(self, response, **kwargs):
        print(f"LLM finished: {response}")

# Use callback
chain = prompt | llm
response = chain.invoke(
    {"input": "test"},
    config={"callbacks": [CustomCallback()]}
)
```

---

## 8. Model Selection Guide

### Available Models

| Model | Cost (1K tokens) | Speed | Use Case |
|-------|-----------------|-------|----------|
| gpt-3.5-turbo | $0.002 | Fast | Intent classification, simple tasks |
| gpt-4 | $0.03 | Slow | Complex reasoning, critical tasks |
| gpt-4-turbo | $0.01 | Medium | Balance of speed & quality |
| gpt-4o | $0.005 | Fast | Multimodal, good balance |

### When to Use Which Model

```python
# Intent Classification - gpt-3.5-turbo
intent_llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0)

# Ticket Extraction - gpt-4 (needs structure)
ticket_llm = ChatOpenAI(model="gpt-4", temperature=0.3)

# General Chat - gpt-3.5-turbo (conversational)
chat_llm = ChatOpenAI(model="gpt-3.5-turbo", temperature=0.7)

# Critical Support - gpt-4 (high stakes)
critical_llm = ChatOpenAI(model="gpt-4", temperature=0.2)
```

---

## 9. Advanced Features

### A. Streaming Responses

```python
from langchain_core.output_parsers import StrOutputParser

async def stream_response(user_input: str):
    chain = prompt | llm | StrOutputParser()
    
    async for chunk in chain.astream({"input": user_input}):
        yield chunk  # Stream to frontend in real-time
```

### B. Function Calling (Tool Use)

```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    temperature=0
)

# Bind tools to LLM
llm_with_tools = llm.bind_tools([create_support_ticket_tool])

# LLM will automatically call the tool when needed
response = llm_with_tools.invoke("I have a login issue")
# LLM detects it needs to create a ticket and calls the tool
```

### C. Multi-Modal (Vision)

```python
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage

llm = ChatOpenAI(model="gpt-4-vision-preview")

message = HumanMessage(
    content=[
        {"type": "text", "text": "What's in this image?"},
        {
            "type": "image_url",
            "image_url": {"url": "https://example.com/image.jpg"}
        }
    ]
)

response = llm.invoke([message])
```

---

## 10. Testing LLM Integration

### Unit Tests

```python
import pytest
from unittest.mock import patch, MagicMock

def test_intent_classification():
    # Mock LLM response
    mock_llm = MagicMock()
    mock_llm.invoke.return_value = MagicMock(content="TICKET")
    
    with patch('app.ai.langgraph_flow.llm', mock_llm):
        state = {"messages": [HumanMessage(content="I have an issue")]}
        result = pre_process_input(state)
        
        assert result["intent"] == "TICKET"
        mock_llm.invoke.assert_called_once()
```

### Integration Tests

```python
import os
os.environ["OPENAI_API_KEY"] = "your-test-key"

def test_real_llm_intent():
    from app.ai.langgraph_flow import pre_process_input
    
    state = {
        "messages": [HumanMessage(content="My account won't login")]
    }
    
    result = pre_process_input(state)
    assert result["intent"] in ["TICKET", "CHAT", "HUMAN"]
```

---

## 11. Requirements Installation

Add these to `requirements.txt`:

```txt
# LangChain & OpenAI
langchain==0.1.0
langchain-openai==0.0.5
langchain-core==0.1.10
langgraph==0.0.20

# OpenAI
openai==1.10.0

# Token counting
tiktoken==0.5.2

# Optional: Monitoring
langsmith==0.0.70
```

Install:

```bash
pip install langchain langchain-openai langchain-core langgraph openai tiktoken
```

---

## 12. Quick Start Example

```python
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

# 1. Initialize LLM
llm = ChatOpenAI(
    model="gpt-3.5-turbo",
    temperature=0.7,
    openai_api_key="your-api-key"
)

# 2. Create prompt
prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful assistant."),
    ("human", "{question}")
])

# 3. Create chain
chain = prompt | llm

# 4. Invoke
response = chain.invoke({"question": "What is LangChain?"})
print(response.content)
```

---

## 13. Environment Setup Checklist

- [ ] Install required packages (`pip install -r requirements.txt`)
- [ ] Get OpenAI API key from https://platform.openai.com/api-keys
- [ ] Add `OPENAI_API_KEY` to `.env` file
- [ ] Configure `LLM_MODEL`, `LLM_TEMPERATURE`, `LLM_MAX_TOKENS`
- [ ] (Optional) Set up LangSmith for monitoring
- [ ] Test LLM connection
- [ ] Run example to verify setup

---

## 14. Troubleshooting

### Error: "Import langchain_openai could not be resolved"

**Solution:**
```bash
pip install langchain-openai
```

### Error: "Incorrect API key provided"

**Solution:**
- Verify `OPENAI_API_KEY` in `.env` file
- Check API key at https://platform.openai.com/api-keys
- Ensure no extra spaces in the key

### Error: "Rate limit exceeded"

**Solution:**
- Add rate limiting in your code
- Use lower tier model (gpt-3.5-turbo)
- Implement caching
- Upgrade your OpenAI plan

### Error: "Context length exceeded"

**Solution:**
```python
# Reduce max_tokens
llm = ChatOpenAI(max_tokens=500)

# Or truncate long conversations
messages = messages[-10:]  # Keep only last 10 messages
```

---

## 15. Best Practices

✅ **DO:**
- Use environment variables for API keys
- Implement fallbacks for LLM failures
- Monitor token usage and costs
- Use appropriate models for tasks
- Add timeout handling
- Cache frequent queries
- Log LLM interactions
- Test with mock LLMs in tests

❌ **DON'T:**
- Hardcode API keys in code
- Use expensive models for simple tasks
- Send sensitive data without review
- Ignore error handling
- Skip input validation
- Forget about rate limits

---

## Summary

**Where LLM is used:**
1. ✅ **Intent Classification** - Understands user intent
2. ✅ **Ticket Extraction** - Extracts structured data
3. ✅ **Response Generation** - Natural language responses
4. ✅ **General Chat** - Conversational AI

**Key Benefits:**
- 🎯 More accurate intent understanding
- 📊 Better information extraction
- 💬 Natural conversations
- 🔄 Context awareness

**Integration Points:**
- `langgraph_flow.py` - Main LLM logic
- `config.py` - Configuration
- `.env` - API keys

---

**Last Updated:** October 20, 2025  
**LangChain Version:** 0.1.0  
**OpenAI Version:** 1.10.0
