# OpenAI LLM Integration - Quick Setup Guide

## 📋 Summary

Your AI chat system now uses **OpenAI's GPT models** for:
1. ✅ **Intent Classification** - Understanding what users want
2. ✅ **Ticket Extraction** - Extracting structured information from conversations
3. ✅ **Natural Responses** - Generating human-like, contextual responses
4. ✅ **General Chat** - Handling open-ended conversations

---

## 🚀 Quick Start (5 Steps)

### Step 1: Install Required Packages

```bash
pip install langchain langchain-openai langchain-core langgraph openai tiktoken
```

Or add to `requirements.txt`:
```txt
langchain==0.1.0
langchain-openai==0.0.5
langchain-core==0.1.10
langgraph==0.0.20
openai==1.10.0
tiktoken==0.5.2
```

Then run:
```bash
pip install -r requirements.txt
```

---

### Step 2: Get OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Click "Create new secret key"
4. Copy the key (starts with `sk-...`)

---

### Step 3: Configure Environment Variables

Create or update `.env` file in your backend folder:

```env
# OpenAI Configuration
OPENAI_API_KEY=sk-your-actual-api-key-here

# LLM Settings (optional - has defaults)
LLM_MODEL=gpt-3.5-turbo
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=1000

# Optional: LangSmith Monitoring
LANGSMITH_API_KEY=your-langsmith-key
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=shopease-support
```

**Important:** Replace `sk-your-actual-api-key-here` with your real API key!

---

### Step 4: Test the Integration

Run the test script:

```powershell
cd D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend
python test_openai_integration.py
```

You should see:
```
✅ API Key found
✅ LLM initialized successfully
✅ Response: Hello, World!
...
🎉 All tests passed!
```

---

### Step 5: Start Your Server

```powershell
uvicorn app.main:app --reload
```

---

## 📁 Files Modified

### 1. `app/core/config.py`
**Added:**
- `OPENAI_API_KEY` configuration
- `LLM_MODEL`, `LLM_TEMPERATURE`, `LLM_MAX_TOKENS` settings

### 2. `app/ai/langgraph_flow.py`
**Added:**
- OpenAI LLM initialization
- LLM-powered intent classification
- LLM-powered ticket extraction
- LLM-powered natural conversation
- Fallback error handling

### 3. New Files Created:
- `OPENAI_LLM_INTEGRATION.md` - Complete integration guide
- `test_openai_integration.py` - Test script

---

## 🎯 Where LLM is Used

### 1. Intent Classification
**Location:** `pre_process_input()` function

**Before (keyword-based):**
```python
if "issue" in message:
    intent = "TICKET"
```

**After (LLM-powered):**
```python
chain = intent_prompt | llm
response = chain.invoke({"message": user_message})
intent = response.content  # "TICKET", "CHAT", etc.
```

**Benefits:**
- ✅ Understands context and nuance
- ✅ Handles typos and slang
- ✅ Better accuracy

---

### 2. Ticket Extraction
**Location:** `ticket_creation_agent()` function

**What it does:**
- Extracts issue description
- Determines priority (Low/Medium/High/Critical)
- Generates natural confirmation message

**Example:**
```
Input: "My login is broken and I have urgent work!"

LLM Extracts:
{
  "description": "User unable to login, urgent access needed",
  "priority": "High"
}

LLM Response: "I've created a high-priority support ticket for your login issue. Our team will address this urgently!"
```

---

### 3. General Chat
**Location:** `general_chat_node()` function

**What it does:**
- Natural conversations
- Answers questions
- Provides helpful guidance

**Example:**
```
User: "What are your support hours?"

LLM: "Our support team is available Monday through Friday, 9 AM to 5 PM EST. 
      For urgent issues outside these hours, you can create a ticket and 
      we'll respond as soon as possible!"
```

---

## 💰 Cost Estimation

### GPT-3.5-Turbo Pricing
- **Input:** $0.0005 per 1K tokens (~750 words)
- **Output:** $0.0015 per 1K tokens

### Typical Usage per Conversation
- Intent Classification: ~100 tokens = $0.0001
- Ticket Extraction: ~300 tokens = $0.0005
- General Chat: ~500 tokens = $0.001

**Average cost per user interaction: ~$0.002 (less than a penny!)**

For 1,000 conversations/day:
- Daily cost: ~$2
- Monthly cost: ~$60

---

## 🔧 Configuration Options

### Model Selection

```env
# Fast & Cheap (recommended for production)
LLM_MODEL=gpt-3.5-turbo

# Smarter but slower
LLM_MODEL=gpt-4

# Best balance (new)
LLM_MODEL=gpt-4o
```

### Temperature Setting

```env
# Deterministic (0.0) - Same input = same output
LLM_TEMPERATURE=0.0

# Balanced (0.7) - Natural variation
LLM_TEMPERATURE=0.7

# Creative (1.0) - More random
LLM_TEMPERATURE=1.0
```

**Recommendation:**
- Intent classification: `0.0` (deterministic)
- Ticket extraction: `0.3` (slightly creative)
- General chat: `0.7` (natural)

---

## 🧪 Testing Your Integration

### Test 1: Simple Chat
```powershell
# PowerShell
$body = @{
    message_text = "Hello, I need help with my account"
    conversation_id = 1
} | ConvertTo-Json

$token = "your-customer-token"

Invoke-RestMethod -Uri "http://localhost:8000/api/v1/ai/chat" `
    -Method Post `
    -Headers @{Authorization="Bearer $token"} `
    -Body $body `
    -ContentType "application/json"
```

### Test 2: Ticket Creation
```powershell
$body = @{
    message_text = "My login is broken and I can't access my account"
    conversation_id = 1
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/v1/ai/chat" `
    -Method Post `
    -Headers @{Authorization="Bearer $token"} `
    -Body $body `
    -ContentType "application/json"
```

**Expected Response:**
```json
{
  "response_text": "I've created a support ticket for your login issue...",
  "action_taken": "TICKET_CREATED",
  "is_complete": true
}
```

---

## 🐛 Troubleshooting

### Error: "Import langchain_openai could not be resolved"

**Solution:**
```bash
pip install langchain-openai
```

### Error: "Incorrect API key"

**Checklist:**
- [ ] API key starts with `sk-`
- [ ] No extra spaces in `.env` file
- [ ] `.env` file is in backend root folder
- [ ] Restart server after adding key

### Error: "Rate limit exceeded"

**Solutions:**
1. **Wait and retry** (free tier has limits)
2. **Upgrade plan** at https://platform.openai.com/account/billing
3. **Add rate limiting** in code:
```python
import time
time.sleep(1)  # Wait 1 second between requests
```

### LLM Returns Invalid JSON

**Already handled with fallback:**
```python
try:
    ticket_details = json.loads(response.content)
except json.JSONDecodeError:
    # Fallback to basic extraction
    ticket_details = {
        "description": conversation_text[:200],
        "priority": "Medium"
    }
```

---

## 📊 Monitoring (Optional)

### LangSmith Setup

1. Sign up at https://smith.langchain.com
2. Get API key
3. Add to `.env`:
```env
LANGSMITH_API_KEY=your-key
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=shopease-support
```

**Benefits:**
- 📈 Track all LLM calls
- 🐛 Debug conversations
- 💰 Monitor costs
- ⚡ Measure latency

---

## ✅ Verification Checklist

Before going to production:

- [ ] Installed all required packages
- [ ] Added OpenAI API key to `.env`
- [ ] Ran `test_openai_integration.py` successfully
- [ ] Tested `/ai/chat` endpoint with Postman
- [ ] Verified intent classification works
- [ ] Verified ticket creation works
- [ ] Verified general chat works
- [ ] Set up monitoring (optional but recommended)
- [ ] Added rate limiting for production
- [ ] Configured appropriate model (gpt-3.5-turbo recommended)

---

## 🎓 Learning Resources

### Official Documentation
- LangChain: https://python.langchain.com/docs/get_started/introduction
- OpenAI: https://platform.openai.com/docs/introduction
- LangGraph: https://langchain-ai.github.io/langgraph/

### Tutorials
- LangChain Quick Start: https://python.langchain.com/docs/get_started/quickstart
- OpenAI API Guide: https://platform.openai.com/docs/guides/text-generation

### Community
- LangChain Discord: https://discord.gg/langchain
- OpenAI Forum: https://community.openai.com/

---

## 🚀 Next Steps

### Phase 1: Basic (Current) ✅
- [x] Intent classification
- [x] Ticket creation
- [x] General chat
- [x] Error handling

### Phase 2: Enhanced (Optional)
- [ ] Streaming responses (real-time typing)
- [ ] Multi-turn conversations (context memory)
- [ ] Function calling (tool use)
- [ ] Custom embeddings (better search)

### Phase 3: Advanced (Future)
- [ ] Multi-modal support (images, audio)
- [ ] RAG (Retrieval Augmented Generation)
- [ ] Fine-tuning custom models
- [ ] Advanced monitoring & analytics

---

## 📞 Support

### Questions?
- Check `OPENAI_LLM_INTEGRATION.md` for detailed guide
- Run `test_openai_integration.py` to diagnose issues
- Review LangChain docs: https://python.langchain.com/

### Common Issues
- API key problems → Check `.env` file
- Import errors → Run `pip install langchain-openai`
- Rate limits → Upgrade OpenAI plan or add delays
- Slow responses → Use gpt-3.5-turbo instead of gpt-4

---

## 🎉 Summary

**You've successfully integrated OpenAI LLM into your AI chat system!**

**What changed:**
- 🧠 Smarter intent understanding
- 📝 Better ticket extraction
- 💬 Natural conversations
- 🎯 Context-aware responses

**What to do next:**
1. Run `test_openai_integration.py` ✅
2. Test with frontend ✅
3. Monitor usage and costs 📊
4. Iterate and improve 🚀

---

**Last Updated:** October 20, 2025  
**Integration Status:** ✅ Complete  
**Ready for Testing:** Yes
