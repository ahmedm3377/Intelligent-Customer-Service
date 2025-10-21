# AI Chat API - Quick Reference Guide

## 🚀 Quick Start (3 Steps)

### 1. Login
```typescript
const loginResponse = await axios.post('/api/v1/auth/customer/login', {
  email: 'customer@example.com',
  password: 'password123'
});
const token = loginResponse.data.access_token;
```

### 2. Send Message
```typescript
const chatResponse = await axios.post(
  '/api/v1/ai/chat',
  { message_text: 'Hello, I need help' },
  { headers: { Authorization: `Bearer ${token}` } }
);
```

### 3. Handle Response
```typescript
console.log(chatResponse.data.response_text);
// "Hello! How can I help you today?"
```

---

## 📡 API Endpoint

```
POST /api/v1/ai/chat
Authorization: Bearer <token>
Content-Type: application/json
```

---

## 📥 Request Format

```typescript
interface MultimodalInput {
  message_text: string;           // Required
  conversation_id?: number;       // Optional: for context
  attachment_id?: number;         // Optional: for files
}
```

**Example:**
```json
{
  "message_text": "My login is broken",
  "conversation_id": 123
}
```

---

## 📤 Response Format

```typescript
interface AIOutput {
  response_text: string;    // AI-generated message
  action_taken: string;     // RESPOND | TICKET_CREATED | REFERRAL_SUCCESS | ERROR
  is_complete: boolean;     // true if conversation ends
}
```

**Example:**
```json
{
  "response_text": "I've created ticket #456 for your login issue",
  "action_taken": "TICKET_CREATED",
  "is_complete": true
}
```

---

## 🎯 Action Types

| Action | Meaning | Complete? |
|--------|---------|-----------|
| `RESPOND` | General chat response | ❌ |
| `TICKET_CREATED` | Support ticket created | ✅ |
| `REFERRAL_SUCCESS` | Connected to human | ✅ |
| `ERROR` | Something went wrong | ❌ |

---

## 💬 Message Examples

### General Question
```json
{
  "message_text": "What are your support hours?"
}
```
→ Response: "We're available Monday-Friday, 9 AM - 5 PM EST"

### Create Ticket
```json
{
  "message_text": "My account is locked and I can't login"
}
```
→ Response: "I've created ticket #789 for your account issue"

### Request Human
```json
{
  "message_text": "I want to speak with a real person"
}
```
→ Response: "Connecting you with an agent..."

---

## ⚛️ React Hook

```typescript
// hooks/useAIChat.ts
import { useState } from 'react';
import axios from 'axios';

export const useAIChat = (token: string) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (message: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(
        '/api/v1/ai/chat',
        { message_text: message },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLoading(false);
      return response.data;
    } catch (err: any) {
      setLoading(false);
      setError(err.response?.data?.detail || 'Failed to send');
      throw err;
    }
  };

  return { sendMessage, loading, error };
};
```

---

## 🎨 React Component

```tsx
// components/ChatWidget.tsx
import { useState } from 'react';
import { useAIChat } from '../hooks/useAIChat';

export const ChatWidget = ({ token }: { token: string }) => {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const { sendMessage, loading } = useAIChat(token);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    // Add user message
    setMessages(prev => [...prev, { role: 'user', text: input }]);
    const msg = input;
    setInput('');

    // Get AI response
    const response = await sendMessage(msg);
    setMessages(prev => [...prev, { 
      role: 'assistant', 
      text: response.response_text 
    }]);
  };

  return (
    <div className="chat-widget">
      <div className="messages">
        {messages.map((m, i) => (
          <div key={i} className={m.role}>{m.text}</div>
        ))}
      </div>
      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyPress={e => e.key === 'Enter' && handleSend()}
      />
      <button onClick={handleSend} disabled={loading}>
        Send
      </button>
    </div>
  );
};
```

---

## 🧪 Testing with PowerShell

### Get Token
```powershell
$login = @{
    email = "customer@example.com"
    password = "password123"
} | ConvertTo-Json

$response = Invoke-RestMethod `
    -Uri "http://localhost:8000/api/v1/auth/customer/login" `
    -Method Post `
    -Body $login `
    -ContentType "application/json"

$token = $response.access_token
```

### Send Message
```powershell
$chat = @{
    message_text = "Hello, I need help"
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri "http://localhost:8000/api/v1/ai/chat" `
    -Method Post `
    -Headers @{Authorization="Bearer $token"} `
    -Body $chat `
    -ContentType "application/json"
```

---

## ❌ Error Handling

```typescript
try {
  const response = await sendMessage(message);
  return response;
} catch (err: any) {
  if (err.response?.status === 401) {
    // Redirect to login
    window.location.href = '/login';
  } else if (err.response?.status === 500) {
    // Show error message
    alert('AI temporarily unavailable');
  } else {
    alert('Failed to send message');
  }
}
```

---

## ⚡ Common Patterns

### Pattern 1: Simple Chat
```typescript
const response = await sendMessage("Hello");
console.log(response.response_text);
```

### Pattern 2: Create Ticket
```typescript
const response = await sendMessage("My account is broken");
if (response.action_taken === 'TICKET_CREATED') {
  navigate('/tickets');
}
```

### Pattern 3: Multi-Turn
```typescript
// First message
await sendMessage("I have a problem");

// Follow-up with context
await sendMessage("It's about my order", conversationId);
```

---

## 📋 Checklist

### Before Deployment
- [ ] Test login endpoint
- [ ] Test chat endpoint with token
- [ ] Handle loading states
- [ ] Handle error states
- [ ] Show ticket creation confirmation
- [ ] Handle human referral action
- [ ] Clear sensitive data on logout
- [ ] Add input validation (max length)

### Security
- [ ] Never log tokens
- [ ] Store token securely (httpOnly cookie)
- [ ] Refresh expired tokens
- [ ] Clear token on logout
- [ ] Validate all user input

---

## 🎯 Action Handlers

```typescript
const handleResponse = (response: AIOutput) => {
  switch (response.action_taken) {
    case 'TICKET_CREATED':
      // Extract ticket ID and redirect
      const ticketId = response.response_text.match(/\d+/)?.[0];
      navigate(`/tickets/${ticketId}`);
      break;
      
    case 'REFERRAL_SUCCESS':
      // Open live chat
      openLiveChat();
      break;
      
    case 'ERROR':
      // Show error
      toast.error(response.response_text);
      break;
      
    default:
      // Continue conversation
      break;
  }
};
```

---

## 🔧 TypeScript Definitions

```typescript
// types/ai.ts
export interface MultimodalInput {
  message_text: string;
  conversation_id?: number | null;
  attachment_id?: number | null;
}

export interface AIOutput {
  response_text: string;
  action_taken: ActionType;
  is_complete: boolean;
}

export type ActionType = 
  | 'RESPOND' 
  | 'TICKET_CREATED' 
  | 'REFERRAL_SUCCESS' 
  | 'ERROR';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  action?: ActionType;
}
```

---

## 📊 Response Time

- **Average:** 2-4 seconds
- **Fast (cached):** 1-2 seconds  
- **Slow (complex):** 4-6 seconds

Show loading indicator after 1 second.

---

## 💰 Rate Limits

- **Free Tier:** 20 requests/minute
- **Paid Tier:** 60 requests/minute

Implement client-side throttling:

```typescript
const throttle = (func: Function, limit: number) => {
  let inThrottle: boolean;
  return (...args: any[]) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

const throttledSend = throttle(sendMessage, 3000); // 3 seconds
```

---

## 🐛 Common Issues

### Issue: "Could not validate credentials"
**Solution:** Token expired, redirect to login

### Issue: "Internal server error"
**Solution:** Retry after 2 seconds, show error message

### Issue: Response takes too long
**Solution:** Show "AI is thinking..." after 1 second

### Issue: Empty response_text
**Solution:** Show default message: "I didn't understand that"

---

## 📞 Support

- **Swagger Docs:** http://localhost:8000/docs
- **Full Guide:** `AI_CHAT_API_DOCUMENTATION.md`
- **Backend Team:** backend-team@company.com

---

## 🎉 You're Ready!

1. ✅ Use the React hook
2. ✅ Handle loading/error states
3. ✅ Display responses
4. ✅ Handle action types
5. ✅ Test thoroughly

**Happy coding!** 🚀
