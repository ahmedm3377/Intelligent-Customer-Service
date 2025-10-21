import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

// Customer Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { CustomerTickets } from './pages/customer/CustomerTickets';
import { CreateTicket } from './pages/customer/CreateTicket';
import { AIChat } from './pages/customer/AIChat';
import { TicketDetail } from './pages/customer/TicketDetail';

// Manager Pages
import { ManagerDashboard, AgentManagement, TicketOversight, PerformanceMetrics, ManagerTicketDetail, ToolConfiguration } from './pages/manager';

// Agent Pages
import { AgentDashboard, AgentTickets, AgentTicketDetail, AIReferredTickets, KnowledgeBase, AgentProfile, AgentDebug } from './pages/agent';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Customer Routes */}
            <Route
              path="/customer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/tickets"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CustomerTickets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/tickets/new"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <CreateTicket />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/tickets/:ticketId"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <TicketDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/ai-chat"
              element={
                <ProtectedRoute allowedRoles={['customer']}>
                  <AIChat />
                </ProtectedRoute>
              }
            />

            {/* Agent Routes */}
            <Route
              path="/agent/dashboard"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/tickets"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentTickets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/tickets/:ticketId"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentTicketDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/ai-referred"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AIReferredTickets />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/knowledge-base"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <KnowledgeBase />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/profile"
              element={
                <ProtectedRoute allowedRoles={['agent']}>
                  <AgentProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent/debug"
              element={
                <ProtectedRoute allowedRoles={['agent', 'manager']}>
                  <AgentDebug />
                </ProtectedRoute>
              }
            />

            {/* Manager Routes */}
            <Route
              path="/manager/dashboard"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <ManagerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/agents"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <AgentManagement />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/tickets"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <TicketOversight />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/tickets/:ticketId"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <ManagerTicketDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/metrics"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <PerformanceMetrics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager/tools"
              element={
                <ProtectedRoute allowedRoles={['manager']}>
                  <ToolConfiguration />
                </ProtectedRoute>
              }
            />

            {/* Shared Ticket Detail Route (accessible by all authenticated users) */}
            <Route
              path="/tickets/:ticketId"
              element={
                <ProtectedRoute allowedRoles={['customer', 'agent', 'manager']}>
                  <TicketDetail />
                </ProtectedRoute>
              }
            />

            {/* Unauthorized Route */}
            <Route
              path="/unauthorized"
              element={
                <div className="container mx-auto px-4 py-8 text-center">
                  <h1 className="text-3xl font-bold text-red-600">Unauthorized</h1>
                  <p className="mt-4">You don't have permission to access this page.</p>
                </div>
              }
            />

            {/* 404 Route */}
            <Route
              path="*"
              element={
                <div className="container mx-auto px-4 py-8 text-center">
                  <h1 className="text-3xl font-bold">404 - Page Not Found</h1>
                  <p className="mt-4">The page you're looking for doesn't exist.</p>
                </div>
              }
            />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
