# AI Chat API Documentation for Frontend Engineers

## 📋 Table of Contents
1. [Overview](#overview)
2. [Authentication](#authentication)
3. [AI Chat Endpoint](#ai-chat-endpoint)
4. [Request/Response Examples](#requestresponse-examples)
5. [Integration Guide](#integration-guide)
6. [React/TypeScript Examples](#reacttypescript-examples)
7. [Error Handling](#error-handling)
8. [Testing](#testing)
9. [Best Practices](#best-practices)
10. [Workflow Diagram](#workflow-diagram)

---

## Overview

### What is the AI Chat API?

The AI Chat API is an intelligent conversation system powered by **OpenAI's GPT models** and **LangGraph workflows**. It provides:

- 🤖 **Natural Language Understanding** - Understands user intent and context
- 🎫 **Automatic Ticket Creation** - Creates support tickets from conversations
- 💬 **General Conversation** - Answers questions and provides guidance
- 👤 **Human Agent Referral** - Connects users with live agents when needed

### Key Features

| Feature | Description |
|---------|-------------|
| **Intent Classification** | AI automatically determines what the user wants (ticket, chat, human agent) |
| **Multimodal Input** | Supports text messages with optional attachments |
| **Conversation Context** | Maintains conversation history via `conversation_id` |
| **Smart Responses** | Generates natural, context-aware responses |
| **Action Tracking** | Returns what action was taken (RESPOND, TICKET_CREATED, etc.) |

---

## Authentication

All AI Chat API requests require **JWT Bearer Token** authentication.

### Getting a Token

Users must first authenticate through the Customer Auth endpoint:

**POST** `/api/v1/auth/customer/login`

```json
{
  "email": "customer@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "customerID": 1,
    "name": "John Doe",
    "email": "customer@example.com"
  }
}
```

### Using the Token

Include the token in the `Authorization` header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## AI Chat Endpoint

### Endpoint Details

**POST** `/api/v1/ai/chat`

Send a message to the AI assistant and receive an intelligent response.

### Request Schema

```typescript
interface MultimodalInput {
  message_text: string;           // Required: User's message
  conversation_id?: number | null; // Optional: Ticket/session ID for context
  attachment_id?: number | null;   // Optional: ID of uploaded file
}
```

### Response Schema

```typescript
interface AIOutput {
  response_text: string;  // AI-generated response message
  action_taken: string;   // Action performed (see Action Types below)
  is_complete: boolean;   // Whether conversation is finished
}
```

### Action Types

| Action Type | Description | `is_complete` |
|-------------|-------------|---------------|
| `RESPOND` | General conversation response | `false` |
| `TICKET_CREATED` | Support ticket was created | `true` |
| `REFERRAL_SUCCESS` | Connected to human agent | `true` |
| `ERROR` | An error occurred | `false` |

---

## Request/Response Examples

### Example 1: General Conversation

**Request:**
```json
POST /api/v1/ai/chat
Authorization: Bearer <token>
Content-Type: application/json

{
  "message_text": "What are your support hours?"
}
```

**Response:**
```json
{
  "response_text": "Our support team is available Monday through Friday, 9 AM to 5 PM EST. For urgent issues outside these hours, you can create a ticket and we'll respond as soon as possible!",
  "action_taken": "RESPOND",
  "is_complete": false
}
```

---

### Example 2: Creating a Support Ticket

**Request:**
```json
POST /api/v1/ai/chat
Authorization: Bearer <token>
Content-Type: application/json

{
  "message_text": "My login is broken and I can't access my account. This is urgent!"
}
```

**Response:**
```json
{
  "response_text": "I've created a high-priority support ticket for your login issue (Ticket ID: 1234). Our team will address this urgently and you should receive a response within 2 hours. Is there anything else I can help you with?",
  "action_taken": "TICKET_CREATED",
  "is_complete": true
}
```

---

### Example 3: Requesting Human Agent

**Request:**
```json
POST /api/v1/ai/chat
Authorization: Bearer <token>
Content-Type: application/json

{
  "message_text": "I need to speak with a real person"
}
```

**Response:**
```json
{
  "response_text": "I'll connect you with a human support agent right away. Please hold for a moment.",
  "action_taken": "REFERRAL_SUCCESS",
  "is_complete": true
}
```

---

### Example 4: Multi-Turn Conversation

**Request 1:**
```json
{
  "message_text": "I'm having trouble with my order"
}
```

**Response 1:**
```json
{
  "response_text": "I'm sorry to hear you're having trouble with your order. Can you tell me more about the issue? For example, is it a problem with shipping, payment, or product quality?",
  "action_taken": "RESPOND",
  "is_complete": false
}
```

**Request 2 (with context):**
```json
{
  "message_text": "The item I received is damaged",
  "conversation_id": 1234  // Optional: Link to previous conversation
}
```

**Response 2:**
```json
{
  "response_text": "I've created a support ticket (ID: 1235) for your damaged item. Our team will contact you within 24 hours to arrange a replacement or refund. We apologize for the inconvenience!",
  "action_taken": "TICKET_CREATED",
  "is_complete": true
}
```

---

## Integration Guide

### Step 1: Set Up API Client

Create a reusable API client for making requests:

```typescript
// api/aiChatClient.ts
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export interface MultimodalInput {
  message_text: string;
  conversation_id?: number | null;
  attachment_id?: number | null;
}

export interface AIOutput {
  response_text: string;
  action_taken: string;
  is_complete: boolean;
}

export const aiChatClient = {
  async sendMessage(
    message: MultimodalInput,
    token: string
  ): Promise<AIOutput> {
    const response = await axios.post<AIOutput>(
      `${API_BASE_URL}/ai/chat`,
      message,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  },
};
```

---

### Step 2: Create a Chat Hook (React)

```typescript
// hooks/useAIChat.ts
import { useState } from 'react';
import { aiChatClient, MultimodalInput, AIOutput } from '../api/aiChatClient';

export const useAIChat = (token: string) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (message: string, conversationId?: number) => {
    setLoading(true);
    setError(null);

    try {
      const input: MultimodalInput = {
        message_text: message,
        conversation_id: conversationId || null,
      };

      const response = await aiChatClient.sendMessage(input, token);
      setLoading(false);
      return response;
    } catch (err: any) {
      setLoading(false);
      const errorMessage = err.response?.data?.detail || 'Failed to send message';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  return { sendMessage, loading, error };
};
```

---

### Step 3: Create Chat Component

```tsx
// components/AIChat.tsx
import React, { useState } from 'react';
import { useAIChat } from '../hooks/useAIChat';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  actionTaken?: string;
}

export const AIChat: React.FC<{ token: string }> = ({ token }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const { sendMessage, loading, error } = useAIChat(token);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    // Add user message to chat
    const userMessage: Message = {
      role: 'user',
      content: input,
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      // Send to AI
      const response = await sendMessage(input);

      // Add AI response to chat
      const aiMessage: Message = {
        role: 'assistant',
        content: response.response_text,
        actionTaken: response.action_taken,
      };
      setMessages(prev => [...prev, aiMessage]);

      // Handle completion
      if (response.is_complete) {
        console.log('Conversation complete:', response.action_taken);
      }
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  return (
    <div className="ai-chat-container">
      {/* Chat Messages */}
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="content">{msg.content}</div>
            {msg.actionTaken && (
              <div className="action-badge">{msg.actionTaken}</div>
            )}
          </div>
        ))}
        {loading && <div className="loading">AI is typing...</div>}
        {error && <div className="error">{error}</div>}
      </div>

      {/* Input Area */}
      <div className="input-area">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
};
```

---

## React/TypeScript Examples

### Example 1: Simple Chat Widget

```tsx
// App.tsx
import { AIChat } from './components/AIChat';
import { useAuth } from './hooks/useAuth';

function App() {
  const { token } = useAuth();

  if (!token) {
    return <div>Please log in to use the chat</div>;
  }

  return (
    <div className="app">
      <h1>Customer Support Chat</h1>
      <AIChat token={token} />
    </div>
  );
}
```

---

### Example 2: Chat with Ticket Context

```tsx
// TicketChat.tsx
import React, { useState, useEffect } from 'react';
import { useAIChat } from '../hooks/useAIChat';

export const TicketChat: React.FC<{
  token: string;
  ticketId?: number;
}> = ({ token, ticketId }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const { sendMessage, loading } = useAIChat(token);

  const handleSend = async () => {
    if (!input.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: input }]);
    
    const userInput = input;
    setInput('');

    try {
      // Send with ticket context
      const response = await sendMessage(userInput, ticketId);
      
      // Add AI response
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.response_text,
        action: response.action_taken
      }]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="ticket-chat">
      {ticketId && (
        <div className="ticket-context">
          Chatting about Ticket #{ticketId}
        </div>
      )}
      
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={msg.role}>
            {msg.content}
          </div>
        ))}
      </div>

      <div className="input">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
        />
        <button onClick={handleSend} disabled={loading}>
          {loading ? 'Sending...' : 'Send'}
        </button>
      </div>
    </div>
  );
};
```

---

### Example 3: Advanced Chat with Action Handlers

```tsx
// AdvancedChat.tsx
import React, { useState } from 'react';
import { useAIChat } from '../hooks/useAIChat';
import { useNavigate } from 'react-router-dom';

export const AdvancedChat: React.FC<{ token: string }> = ({ token }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const { sendMessage, loading } = useAIChat(token);
  const navigate = useNavigate();

  const handleSend = async () => {
    if (!input.trim()) return;

    setMessages(prev => [...prev, { role: 'user', content: input }]);
    const userInput = input;
    setInput('');

    try {
      const response = await sendMessage(userInput);
      
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.response_text,
        action: response.action_taken
      }]);

      // Handle different actions
      switch (response.action_taken) {
        case 'TICKET_CREATED':
          // Extract ticket ID from response and navigate
          const ticketMatch = response.response_text.match(/ID:?\s*(\d+)/i);
          if (ticketMatch) {
            const ticketId = ticketMatch[1];
            setTimeout(() => {
              navigate(`/tickets/${ticketId}`);
            }, 2000);
          }
          break;

        case 'REFERRAL_SUCCESS':
          // Show live chat widget or redirect
          navigate('/live-support');
          break;

        case 'ERROR':
          // Show error notification
          console.error('AI Error:', response.response_text);
          break;
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="advanced-chat">
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="content">{msg.content}</div>
            {msg.action && msg.action !== 'RESPOND' && (
              <span className="badge">{msg.action}</span>
            )}
          </div>
        ))}
      </div>

      <div className="input-area">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
          placeholder="Ask me anything..."
          disabled={loading}
        />
        <button onClick={handleSend} disabled={loading}>
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
};
```

---

## Error Handling

### Common Error Responses

#### 401 Unauthorized
```json
{
  "detail": "Could not validate credentials"
}
```

**Cause:** Invalid or expired token  
**Solution:** Redirect user to login

---

#### 500 Internal Server Error
```json
{
  "detail": "An internal error occurred during AI processing."
}
```

**Cause:** Server-side error (LLM failure, database error, etc.)  
**Solution:** Show user-friendly error message and retry option

---

### Error Handling Example

```typescript
// hooks/useAIChat.ts
const sendMessage = async (message: string) => {
  try {
    const response = await aiChatClient.sendMessage({
      message_text: message,
    }, token);
    return response;
  } catch (err: any) {
    if (err.response?.status === 401) {
      // Redirect to login
      window.location.href = '/login';
    } else if (err.response?.status === 500) {
      // Show user-friendly error
      throw new Error('Our AI is temporarily unavailable. Please try again.');
    } else {
      // Generic error
      throw new Error('Failed to send message. Please check your connection.');
    }
  }
};
```

---

## Testing

### Manual Testing with PowerShell

#### 1. Login and Get Token

```powershell
$loginBody = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/auth/customer/login" `
    -Method Post `
    -Body $loginBody `
    -ContentType "application/json"

$token = $loginResponse.access_token
Write-Host "Token: $token"
```

---

#### 2. Send Chat Message

```powershell
$chatBody = @{
    message_text = "Hello, I need help with my account"
} | ConvertTo-Json

$chatResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/ai/chat" `
    -Method Post `
    -Headers @{Authorization="Bearer $token"} `
    -Body $chatBody `
    -ContentType "application/json"

$chatResponse | ConvertTo-Json -Depth 10
```

---

#### 3. Create Ticket via Chat

```powershell
$ticketBody = @{
    message_text = "My login is broken and I can't access my account"
} | ConvertTo-Json

$ticketResponse = Invoke-RestMethod -Uri "http://localhost:8000/api/v1/ai/chat" `
    -Method Post `
    -Headers @{Authorization="Bearer $token"} `
    -Body $ticketBody `
    -ContentType "application/json"

$ticketResponse | ConvertTo-Json -Depth 10
```

---

### Automated Testing (Jest)

```typescript
// __tests__/aiChat.test.ts
import { aiChatClient } from '../api/aiChatClient';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AI Chat Client', () => {
  const mockToken = 'mock-token-123';

  it('should send a message successfully', async () => {
    const mockResponse = {
      data: {
        response_text: 'Hello! How can I help you?',
        action_taken: 'RESPOND',
        is_complete: false,
      },
    };

    mockedAxios.post.mockResolvedValueOnce(mockResponse);

    const result = await aiChatClient.sendMessage(
      { message_text: 'Hello' },
      mockToken
    );

    expect(result.response_text).toBe('Hello! How can I help you?');
    expect(result.action_taken).toBe('RESPOND');
  });

  it('should handle ticket creation', async () => {
    const mockResponse = {
      data: {
        response_text: 'Ticket created with ID 123',
        action_taken: 'TICKET_CREATED',
        is_complete: true,
      },
    };

    mockedAxios.post.mockResolvedValueOnce(mockResponse);

    const result = await aiChatClient.sendMessage(
      { message_text: 'My account is broken' },
      mockToken
    );

    expect(result.action_taken).toBe('TICKET_CREATED');
    expect(result.is_complete).toBe(true);
  });
});
```

---

## Best Practices

### 1. **Always Include Authorization Header**
```typescript
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json',
}
```

### 2. **Handle Loading States**
```tsx
{loading && <div>AI is typing...</div>}
<button disabled={loading}>Send</button>
```

### 3. **Show Error Messages**
```tsx
{error && <div className="error">{error}</div>}
```

### 4. **Use Conversation Context**
```typescript
// Link messages to existing ticket/conversation
conversation_id: ticketId
```

### 5. **Handle Completion States**
```typescript
if (response.is_complete) {
  // Close chat, redirect, or show success message
}
```

### 6. **Implement Retry Logic**
```typescript
const sendWithRetry = async (message: string, retries = 3) => {
  for (let i = 0; i < retries; i++) {
    try {
      return await sendMessage(message);
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
};
```

### 7. **Validate Input**
```typescript
if (!input.trim()) {
  setError('Message cannot be empty');
  return;
}

if (input.length > 1000) {
  setError('Message is too long (max 1000 characters)');
  return;
}
```

### 8. **Clear Sensitive Data**
```typescript
// Clear messages when user logs out
useEffect(() => {
  return () => {
    setMessages([]);
    setInput('');
  };
}, []);
```

---

## Workflow Diagram

```
User Input
    ↓
Frontend sends POST /api/v1/ai/chat
    ↓
Backend: Authentication Check
    ↓
Backend: LangGraph Workflow
    ├─→ Pre-Process (Intent Classification)
    │       ↓
    │   ┌─────────────┬──────────────┬─────────────┐
    │   TICKET      CHAT         HUMAN         APPOINTMENT
    │   ↓             ↓              ↓              ↓
    ├─→ Ticket      General      Refer to      General
    │   Creator     Chat Node    Human Node    Chat Node
    │   ↓             ↓              ↓              ↓
    └─→ Create      Generate     Connect to    Generate
        Ticket      Response     Agent         Response
            ↓            ↓             ↓             ↓
            └────────────┴─────────────┴─────────────┘
                            ↓
                    Return AIOutput
                            ↓
                    Frontend receives response
                            ↓
                    Update UI & Handle Actions
```

---

## Quick Reference

### Endpoint
```
POST /api/v1/ai/chat
```

### Headers
```
Authorization: Bearer <token>
Content-Type: application/json
```

### Request Body
```json
{
  "message_text": "string",
  "conversation_id": number | null,
  "attachment_id": number | null
}
```

### Response Body
```json
{
  "response_text": "string",
  "action_taken": "RESPOND|TICKET_CREATED|REFERRAL_SUCCESS|ERROR",
  "is_complete": boolean
}
```

---

## Support & Resources

### Documentation
- **Backend API Docs**: http://localhost:8000/docs (Swagger UI)
- **OpenAI Integration Guide**: See `OPENAI_LLM_INTEGRATION.md`
- **LangGraph Docs**: https://langchain-ai.github.io/langgraph/

### Testing
- **Test Script**: `test_openai_integration.py`
- **Postman Collection**: Available on request

### Contact
- **Backend Team**: backend-team@yourcompany.com
- **AI/ML Team**: ai-team@yourcompany.com

---

## Changelog

### v1.0.0 (Current)
- ✅ OpenAI GPT integration
- ✅ Intent classification (TICKET, CHAT, HUMAN)
- ✅ Automatic ticket creation
- ✅ General conversation support
- ✅ Human agent referral
- ✅ Conversation context support

### Planned Features (v2.0.0)
- 🔄 Streaming responses
- 📎 Attachment support (images, files)
- 🎯 Advanced intent classification
- 📊 Conversation analytics
- 🌐 Multi-language support

---

**Last Updated:** October 20, 2025  
**API Version:** 1.0.0  
**Status:** ✅ Production Ready
