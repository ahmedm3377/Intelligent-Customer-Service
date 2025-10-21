# 🤖 AI Chat - Quick Reference Card

## 🚀 Quick Start

### Import and Use
```typescript
import { useAIChat } from '../hooks/useAIChat';

const { sendMessage, loading, error, clearError } = useAIChat();

// Send a message
const response = await sendMessage("Hello, I need help");
```

---

## 📡 API Endpoint

**POST** `/api/v1/ai/chat`

**Request:**
```json
{
  "message_text": "string",
  "conversation_id": number | null,
  "attachment_id": number | null
}
```

**Response:**
```json
{
  "response_text": "string",
  "action_taken": "RESPOND | TICKET_CREATED | REFERRAL_SUCCESS | ERROR",
  "is_complete": boolean,
  "ticketID": number
}
```

---

## 🎯 Action Types

| Type | Icon | Meaning | Auto-action |
|------|------|---------|-------------|
| `RESPOND` | 💬 | Normal conversation | Continue chatting |
| `TICKET_CREATED` | 🎫 | Ticket was created | Show ticket link |
| `REFERRAL_SUCCESS` | 👤 | Connected to agent | Show notification |
| `ERROR` | ❌ | Error occurred | Show error message |

---

## 🎨 Component Structure

```
AIChat Component
├── Header (Title + Conversation ID)
├── Messages Area
│   ├── Message Bubbles (User/AI)
│   ├── Action Badges
│   ├── Ticket Links
│   ├── Loading Spinner
│   └── Error Display
└── Input Area
    ├── Textarea (max 1000 chars)
    ├── Character Counter
    ├── Send Button
    └── Helper Tips
```

---

## ⌨️ Keyboard Shortcuts

- **Enter** - Send message
- **Shift + Enter** - New line
- **Escape** - (Future: Close chat)

---

## 📁 Files Location

```
src/
├── hooks/
│   ├── useAIChat.ts          ← Main hook
│   └── index.ts              ← Exports
├── pages/customer/
│   └── AIChat.tsx            ← Chat UI
├── types/
│   └── index.ts              ← TypeScript types
├── services/
│   └── aiService.ts          ← API calls
└── components/
    └── Navbar.tsx            ← Navigation link
```

---

## 🔧 Hook API

### `useAIChat()`

Returns:
```typescript
{
  sendMessage: (message, conversationId?, attachmentId?) => Promise<AIOutput>
  loading: boolean
  error: string | null
  clearError: () => void
}
```

---

## 💡 Usage Examples

### Basic Message
```typescript
const response = await sendMessage("What are your hours?");
console.log(response.response_text);
```

### With Conversation Context
```typescript
const response = await sendMessage(
  "Tell me more",
  conversationId
);
```

### With Attachment (Future)
```typescript
const response = await sendMessage(
  "See attached file",
  conversationId,
  attachmentId
);
```

### Handle Ticket Creation
```typescript
if (response.action_taken === 'TICKET_CREATED') {
  navigate(`/customer/tickets/${response.ticketID}`);
}
```

---

## 🎨 Styling Classes

- **User Message:** `bg-primary-600 text-white`
- **AI Message:** `bg-gray-100 text-gray-800`
- **Ticket Badge:** `bg-green-100 text-green-800`
- **Agent Badge:** `bg-yellow-100 text-yellow-800`
- **Error Badge:** `bg-red-100 text-red-800`

---

## 🔒 Security Checklist

- [x] JWT authentication required
- [x] Token in Authorization header
- [x] Input validation (max 1000 chars)
- [x] XSS prevention (React escapes)
- [x] Error messages sanitized
- [x] HTTPS in production

---

## 🐛 Common Issues

### "Could not validate credentials"
→ Token expired, redirect to login (auto-handled)

### "Failed to send message"
→ Check network and backend status

### Messages not appearing
→ Check console for errors, verify API response

### Action badge not showing
→ Verify `action_taken` in response

---

## 📊 TypeScript Types

```typescript
type ActionType = 
  | 'RESPOND'
  | 'TICKET_CREATED' 
  | 'REFERRAL_SUCCESS'
  | 'ERROR';

interface MultimodalInput {
  message_text: string;
  conversation_id?: number | null;
  attachment_id?: number | null;
}

interface AIOutput {
  response_text: string;
  action_taken: ActionType;
  is_complete: boolean;
  ticketID?: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  action?: ActionType;
  ticketID?: number;
}
```

---

## 🧪 Test Scenarios

### Test 1: General Chat
```
Send: "What are your support hours?"
Expect: AI response with RESPOND action
```

### Test 2: Create Ticket
```
Send: "My login is broken"
Expect: AI creates ticket, shows TICKET_CREATED badge
```

### Test 3: Human Agent
```
Send: "I want to speak with a person"
Expect: REFERRAL_SUCCESS action, notification shown
```

### Test 4: Error Handling
```
Disconnect network → Send message
Expect: User-friendly error message
```

---

## 📍 Navigation

### Access AI Chat
- **Navbar:** Click "🤖 AI Chat"
- **Dashboard:** Click "Chat with AI" button
- **Direct:** `/customer/ai-chat`

### Routes
- `/customer/ai-chat` - Main chat page
- `/customer/tickets/:id` - View ticket (linked from chat)
- `/customer/dashboard` - Back to dashboard

---

## 🎯 Features

✅ Real-time AI responses
✅ Conversation context
✅ Automatic ticket creation
✅ Human agent referral
✅ Error handling
✅ Loading states
✅ Action badges
✅ Character counter
✅ Keyboard shortcuts
✅ Clear chat
✅ Responsive design
✅ Smooth animations

---

## 📚 Documentation

- **AI_CHAT_INTEGRATION.md** - Full integration guide
- **AI_CHAT_IMPLEMENTATION_SUMMARY.md** - Summary
- **AI_CHAT_API_DOCUMENTATION.md** - Backend API docs
- **AI_CHAT_QUICK_REFERENCE.md** - Backend quick ref

---

## 💻 Development

### Start Backend
```bash
cd backend
uvicorn app.main:app --reload
```

### Start Frontend
```bash
cd frontend
npm run dev
```

### Test
```bash
# Login as customer
# Navigate to /customer/ai-chat
# Send: "Hello, I need help"
```

---

## 🎉 Quick Win!

**Want to see it in action?**

1. Start backend and frontend
2. Login as customer
3. Click "🤖 AI Chat" in navbar
4. Type: "My password reset isn't working"
5. Watch AI create a ticket automatically! ✨

---

## 📞 Need Help?

- **Code:** `src/hooks/useAIChat.ts`
- **UI:** `src/pages/customer/AIChat.tsx`
- **Types:** `src/types/index.ts`
- **Docs:** All AI_CHAT_*.md files

**Happy Coding! 🚀**
