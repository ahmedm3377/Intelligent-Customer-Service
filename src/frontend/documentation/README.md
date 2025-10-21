# AI Customer Service Frontend

A comprehensive React + TypeScript + TailwindCSS frontend application for the AI Customer Service system.

## 🚀 Features

### Completed ✅
- ✅ React 18 with TypeScript
- ✅ TailwindCSS for styling
- ✅ React Router for navigation
- ✅ Axios for API calls
- ✅ Context API for authentication
- ✅ Role-based authentication (Customer, Agent, Manager)
- ✅ Protected routes
- ✅ API service layer (31 backend endpoints covered)
- ✅ TypeScript interfaces for all data types
- ✅ Login and Registration pages
- ✅ Navigation component with role-based menus
- ✅ Loading spinners
- ✅ Ticket cards component
- ✅ Environment configuration
- ✅ **Customer Dashboard** (Complete!)
- ✅ **Customer Tickets Page** (List, search, filter)
- ✅ **Create Ticket Form** (Validation, submission)
- ✅ **AI Chat Interface** (Real-time chat)
- ✅ **Ticket Detail Page** (Full ticket view)

### In Progress 🔄
- Agent Dashboard  
- Manager Dashboard
- Agent Management UI
- Performance Metrics UI

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── LoadingSpinner.tsx
│   │   ├── Navbar.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── TicketCard.tsx
│   ├── context/            # React Context providers
│   │   └── AuthContext.tsx
│   ├── pages/              # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── customer/       # Customer pages (TODO)
│   │   ├── agent/          # Agent pages (TODO)
│   │   └── manager/        # Manager pages (TODO)
│   ├── services/           # API service layer
│   │   ├── api.ts          # Axios instance
│   │   ├── authService.ts  # Auth API calls
│   │   ├── ticketService.ts
│   │   ├── aiService.ts
│   │   ├── agentService.ts
│   │   ├── managerService.ts
│   │   └── customerService.ts
│   ├── types/              # TypeScript definitions
│   │   └── index.ts        # All type definitions
│   ├── utils/              # Utility functions (TODO)
│   ├── App.tsx             # Main app with router
│   ├── main.tsx            # Entry point
│   └── index.css           # TailwindCSS styles
├── .env                    # Environment variables
├── .env.example            # Environment template
├── tailwind.config.js      # Tailwind configuration
├── postcss.config.js       # PostCSS configuration
├── tsconfig.json           # TypeScript configuration
├── vite.config.ts          # Vite configuration
└── package.json            # Dependencies
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ installed
- Backend API running on `http://localhost:8000`

### Installation

```bash
# Dependencies are already installed
# If you need to reinstall:
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:5173`

## 🔐 Authentication

### Login Endpoints
- **Customer Login**: POST `/auth/login`
- **Agent Login**: POST `/auth/agent-login`
- **Manager Login**: POST `/auth/manager-login`

### Registration
- **Customer Registration**: POST `/auth/register` (only customers can self-register)

### Token Storage
- JWT tokens are stored in `localStorage`
- Automatically attached to all API requests via Axios interceptors
- Auto-redirect to login on 401 errors

## 📋 To-Do: Implement Dashboard Pages

### 1. Customer Dashboard (`src/pages/customer/`)

#### `CustomerDashboard.tsx`
Features:
- View all my tickets
- Create new ticket button
- AI chat interface link
- Ticket status overview cards
- Recent tickets list

#### `CustomerTickets.tsx`
Features:
- List all tickets with pagination
- Filter by status (Open, In Progress, Resolved)
- Search tickets
- View ticket details
- Track ticket progress

#### `CreateTicket.tsx`
Features:
- Form to create new ticket
- Title and description inputs
- Category selection
- Submit to backend

#### `AIChat.tsx`
Features:
- Chat interface with AI
- Send multimodal messages (text, image, audio, file)
- Display AI responses
- Show action taken (ticket created, etc.)
- Chat history

### 2. Agent Dashboard (`src/pages/agent/`)

#### `AgentDashboard.tsx`
Features:
- My assigned tickets overview
- AI-referred tickets count
- Quick stats (total, resolved, in progress)
- Recent activity
- Quick actions

#### `AgentTickets.tsx`
Features:
- List assigned tickets
- Filter by status
- Search functionality
- Update ticket status
- Add internal notes
- Resolve tickets
- Escalate to manager
- View customer history

#### `AICollaboration.tsx`
Features:
- AI-referred tickets list
- Take over from AI
- Provide AI feedback
- Rate AI responses
- Correct AI responses
- View AI suggestions

#### `AgentProfile.tsx`
Features:
- View/edit profile
- Update specialization
- View performance stats
- Activity history

### 3. Manager Dashboard (`src/pages/manager/`)

#### `ManagerDashboard.tsx`
Features:
- System overview
- Key metrics cards
- Agent performance summary
- Escalated tickets count
- AI performance metrics
- Recent escalations

#### `AgentManagement.tsx`
Features:
- List all agents
- Create new agent
- Edit agent details
- Delete/deactivate agents
- View agent specializations
- Filter and search agents

#### `TicketOversight.tsx`
Features:
- View all tickets
- Escalated tickets section
- Assign tickets to agents
- Reassign tickets
- Search and filter
- Bulk operations

#### `PerformanceMetrics.tsx`
Features:
- System KPIs dashboard
- Ticket volume charts
- Resolution time metrics
- Agent workload distribution
- AI confidence scores
- Customer satisfaction metrics
- Date range filters
- Export reports

#### `AIManagement.tsx`
Features:
- Review AI responses
- View AI feedback from agents
- AI performance analytics
- Configure AI tools
- Enable/disable tools

## 🎨 UI Components to Create

### Additional Components Needed

1. **`Modal.tsx`** - Generic modal component
2. **`Table.tsx`** - Data table with sorting
3. **`Chart.tsx`** - Chart wrapper (use recharts)
4. **`FormInput.tsx`** - Reusable form input
5. **`Button.tsx`** - Standardized button
6. **`Badge.tsx`** - Status badge component
7. **`Card.tsx`** - Generic card container
8. **`Pagination.tsx`** - Pagination controls
9. **`SearchBar.tsx`** - Search input
10. **`FilterDropdown.tsx`** - Filter component
11. **`FileUpload.tsx`** - File upload for AI chat
12. **`ErrorBoundary.tsx`** - Error boundary component
13. **`Toast.tsx`** - Notification toast

## 📊 Example: Customer Dashboard Implementation

```tsx
// src/pages/customer/CustomerDashboard.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ticketService } from '../../services/ticketService';
import { TicketCard } from '../../components/TicketCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Ticket } from '../../types';

export const CustomerDashboard: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setIsLoading(true);
      const data = await ticketService.getMyTickets({ limit: 5 });
      setTickets(data);
      setError(null);
    } catch (err) {
      setError('Failed to load tickets');
      console.error('Error loading tickets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Customer Dashboard
        </h1>
        <div className="space-x-4">
          <Link to="/customer/tickets/new" className="btn-primary">
            Create New Ticket
          </Link>
          <Link to="/customer/ai-chat" className="btn-secondary">
            Chat with AI
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700">
            Total Tickets
          </h3>
          <p className="text-3xl font-bold text-primary-600 mt-2">
            {tickets.length}
          </p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700">
            Open Tickets
          </h3>
          <p className="text-3xl font-bold text-yellow-600 mt-2">
            {tickets.filter(t => t.status === 'Open').length}
          </p>
        </div>
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-700">Resolved</h3>
          <p className="text-3xl font-bold text-green-600 mt-2">
            {tickets.filter(t => t.status === 'Resolved').length}
          </p>
        </div>
      </div>

      {/* Recent Tickets */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">
            Recent Tickets
          </h2>
          <Link
            to="/customer/tickets"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            View All →
          </Link>
        </div>

        {tickets.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-gray-600 mb-4">No tickets yet</p>
            <Link to="/customer/tickets/new" className="btn-primary">
              Create Your First Ticket
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.ticketID}
                ticket={ticket}
                onClick={() => {/* Navigate to ticket details */}}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
```

## 🔧 Utility Functions to Create

### `src/utils/format.ts`
```typescript
export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const formatDateTime = (date: string): string => {
  return new Date(date).toLocaleString('en-US');
};

export const formatRelativeTime = (date: string): string => {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  return `${diffDays} days ago`;
};
```

### `src/utils/validation.ts`
```typescript
export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validatePassword = (password: string): string | null => {
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
};
```

## 🎨 TailwindCSS Custom Classes

Already configured in `src/index.css`:
- `btn-primary` - Primary action button (blue)
- `btn-secondary` - Secondary action button (gray)
- `btn-danger` - Danger/delete button (red)
- `input-field` - Form input styling
- `card` - Card container with shadow
- `badge` - Base badge styling
- `badge-success` - Green badge (resolved, success)
- `badge-warning` - Yellow badge (in progress, pending)
- `badge-danger` - Red badge (escalated, error)
- `badge-info` - Blue badge (info, new)

## 🧪 Testing

### Setup Testing (TODO)
```bash
npm install -D @testing-library/react @testing-library/jest-dom @testing-library/user-event vitest jsdom
```

### Test Files to Create
- `__tests__/components/` - Component tests
- `__tests__/services/` - Service/API tests
- `__tests__/pages/` - Page integration tests
- `__tests__/utils/` - Utility function tests

## 📦 Additional Packages to Consider

### Recommended Additions
```bash
# Form handling with validation
npm install react-hook-form zod @hookform/resolvers

# Charts and data visualization
npm install recharts

# Date handling
npm install date-fns

# Toast notifications
npm install react-hot-toast

# Icons
npm install lucide-react

# Rich text editor (for ticket descriptions)
npm install @tiptap/react @tiptap/starter-kit

# File upload with preview
npm install react-dropzone
```

## 🚦 Development Workflow

1. **Start Backend**: Ensure backend is running on `http://localhost:8000`
   ```bash
   cd ../backend
   uvicorn app.main:app --reload
   ```

2. **Start Frontend**: Run the development server
   ```bash
   npm run dev
   ```

3. **Test Authentication**: 
   - Register a new customer account
   - Login as customer/agent/manager
   - Verify protected routes work

4. **Implement Dashboards**: Follow the To-Do list above systematically

5. **Test Features**: Test each feature with the backend API

6. **Build for Production**: 
   ```bash
   npm run build
   npm run preview
   ```

## 🐛 Troubleshooting

### CORS Issues
If you encounter CORS errors, verify your backend `main.py` has:
```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### API Connection Issues
- ✅ Verify backend is running on port 8000
- ✅ Check `.env` file has correct `VITE_API_BASE_URL`
- ✅ Check browser console for errors
- ✅ Test API endpoints with curl or Postman

### TypeScript Errors
- Run `npm run build` to check for type errors
- Ensure all service methods match backend API
- Check that all imports use correct paths

### Styling Issues
- Clear Tailwind cache: `npx tailwindcss -o src/index.css`
- Restart dev server: `Ctrl+C` then `npm run dev`

## 📚 Resources

- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/)
- [TailwindCSS Documentation](https://tailwindcss.com/)
- [React Router Documentation](https://reactrouter.com/)
- [Axios Documentation](https://axios-http.com/)
- [Vite Documentation](https://vite.dev/)

## 🎯 Implementation Roadmap

### Phase 1: Core Features ✅
- [x] Project setup
- [x] Authentication system
- [x] API service layer
- [x] Protected routing
- [x] Basic components

### Phase 2: Customer Features ✅
- [x] Customer Dashboard
- [x] Ticket List & Details
- [x] Create Ticket Form
- [x] AI Chat Interface

### Phase 3: Agent Features (Next)
- [ ] Agent Dashboard
- [ ] Ticket Management
- [ ] AI Collaboration
- [ ] Customer History View
- [ ] Agent Profile

### Phase 4: Manager Features
- [ ] Manager Dashboard
- [ ] Agent Management (CRUD)
- [ ] Ticket Oversight
- [ ] Performance Metrics
- [ ] AI Response Review
- [ ] Tool Configuration

### Phase 5: Polish & Testing
- [ ] Add loading states
- [ ] Error handling
- [ ] Form validation
- [ ] Toast notifications
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests

### Phase 6: Deployment
- [ ] Environment configuration
- [ ] Production build
- [ ] Docker containerization
- [ ] CI/CD pipeline
- [ ] Monitoring setup

---

**Status**: Foundation Complete ✅ - Ready for Dashboard Implementation  
**Framework**: React 18 + TypeScript + Vite + TailwindCSS  
**Backend API**: FastAPI with 31 endpoints integrated  
**Authentication**: JWT-based with 3 roles (Customer, Agent, Manager)
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
