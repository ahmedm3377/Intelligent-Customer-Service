import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { agentService } from '../../services/agentService';
import { TicketCard } from '../../components/TicketCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Ticket } from '../../types';

export const AgentDashboard: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [aiReferredTickets, setAiReferredTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      console.log('🔍 Loading agent dashboard data...');
      console.log('📍 API Base URL:', import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1');
      console.log('🔑 Token:', localStorage.getItem('token') ? 'Present' : 'Missing');
      
      // Try to load my assigned tickets
      let myTickets: Ticket[] = [];
      let aiTickets: Ticket[] = [];
      let ticketError = null;
      let aiError = null;
      
      try {
        console.log('📥 Fetching GET /agent/tickets...');
        myTickets = await agentService.getMyTickets({ limit: 10 });
        console.log('✅ Tickets loaded:', myTickets.length);
      } catch (ticketErr: any) {
        ticketError = ticketErr;
        console.error('❌ Error loading tickets:', ticketErr);
        console.log('Status:', ticketErr.response?.status);
        console.log('URL:', ticketErr.config?.url);
        console.log('Detail:', ticketErr.response?.data?.detail);
        console.log('Message:', ticketErr.message);
      }
      
      // Try to load AI-referred tickets
      try {
        console.log('📥 Fetching GET /agent/tickets/ai-referred...');
        aiTickets = await agentService.getAIReferredTickets({ limit: 5 });
        console.log('✅ AI-referred tickets loaded:', aiTickets.length);
      } catch (aiErr: any) {
        aiError = aiErr;
        console.error('❌ Error loading AI-referred tickets:', aiErr);
        console.log('Status:', aiErr.response?.status);
        console.log('URL:', aiErr.config?.url);
        console.log('Detail:', aiErr.response?.data?.detail);
        console.log('Message:', aiErr.message);
      }
      
      setTickets(myTickets);
      setAiReferredTickets(aiTickets);
      
      // Set error with detailed info if both failed
      if (ticketError && aiError) {
        const status = ticketError.response?.status || aiError.response?.status;
        const detail = ticketError.response?.data?.detail || aiError.response?.data?.detail;
        
        if (status === 401) {
          setError('Authentication failed. Please login again as an agent.');
        } else if (status === 404) {
          setError('Agent endpoints not found. Please ensure backend is running on port 8000.');
        } else if (!status) {
          setError('Cannot connect to backend. Please ensure backend is running at http://localhost:8000');
        } else {
          setError(`Failed to load data (HTTP ${status}): ${detail || 'Unknown error'}. Check console for details.`);
        }
      } else if (myTickets.length === 0 && aiTickets.length === 0) {
        setError(null); // No error, just no data
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.detail || err.message || 'Unknown error';
      setError(`Failed to load dashboard data: ${errorMsg}`);
      console.error('❌ Dashboard error:', err);
      console.log('Error details:', errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  // Calculate stats
  const openTickets = tickets.filter(t => t.status === 'Open').length;
  const inProgressTickets = tickets.filter(t => t.status === 'In Progress').length;
  const resolvedToday = tickets.filter(t => {
    if (!t.resolvedAt) return false;
    const resolvedDate = new Date(t.resolvedAt);
    const today = new Date();
    return resolvedDate.toDateString() === today.toDateString();
  }).length;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Agent Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage your assigned tickets and collaborate with AI</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold">⚠️ Error Loading Data</p>
              <p className="text-sm mt-1">{error}</p>
              <p className="text-sm mt-2">
                Check browser console (F12) for detailed error information.
              </p>
            </div>
            <button
              onClick={loadDashboardData}
              className="btn-secondary text-sm ml-4"
            >
              🔄 Retry
            </button>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="text-3xl font-bold">{tickets.length}</div>
          <div className="text-blue-100 mt-1">Total Assigned</div>
        </div>
        
        <div className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
          <div className="text-3xl font-bold">{openTickets}</div>
          <div className="text-yellow-100 mt-1">Open Tickets</div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="text-3xl font-bold">{inProgressTickets}</div>
          <div className="text-green-100 mt-1">In Progress</div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="text-3xl font-bold">{resolvedToday}</div>
          <div className="text-purple-100 mt-1">Resolved Today</div>
        </div>
      </div>

      {/* AI-Referred Tickets Alert */}
      {aiReferredTickets.length > 0 && (
        <div className="bg-orange-100 border-l-4 border-orange-500 text-orange-700 p-4 mb-6 rounded">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-2xl mr-3">🤖</span>
              <div>
                <h3 className="font-semibold">AI Needs Your Help!</h3>
                <p className="text-sm">
                  {aiReferredTickets.length} ticket{aiReferredTickets.length > 1 ? 's' : ''} referred by AI for human review
                </p>
              </div>
            </div>
            <Link to="/agent/ai-referred" className="btn-primary">
              Review Now
            </Link>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link to="/agent/tickets" className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg mr-4">
              <span className="text-3xl">🎫</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">All Tickets</h3>
              <p className="text-sm text-gray-600">View and manage all assigned tickets</p>
            </div>
          </div>
        </Link>

        <Link to="/agent/knowledge-base" className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg mr-4">
              <span className="text-3xl">📚</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Knowledge Base</h3>
              <p className="text-sm text-gray-600">Search for solutions and articles</p>
            </div>
          </div>
        </Link>

        <Link to="/agent/profile" className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg mr-4">
              <span className="text-3xl">👤</span>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">My Profile</h3>
              <p className="text-sm text-gray-600">View and update your profile</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Tickets */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Recent Tickets</h2>
          <Link to="/agent/tickets" className="text-primary-600 hover:text-primary-700 font-medium">
            View All →
          </Link>
        </div>

        {tickets.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">{error ? '⚠️' : '🎉'}</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {error ? 'No Tickets Available' : 'No Tickets Assigned'}
            </h3>
            <p className="text-gray-600 mb-4">
              {error 
                ? 'Unable to load tickets. The backend agent endpoints may not be implemented yet.'
                : 'You\'re all caught up! New tickets will appear here.'}
            </p>
            {error && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded text-left max-w-2xl mx-auto">
                <p className="text-sm text-blue-900 font-semibold mb-2">ℹ️ Backend Not Ready</p>
                <p className="text-sm text-blue-800 mb-2">
                  The Agent Dashboard frontend is complete, but the backend agent API endpoints 
                  have not been implemented yet.
                </p>
                <p className="text-sm text-blue-800">
                  See <code className="bg-blue-100 px-1 rounded">AGENT_BACKEND_NOT_READY.md</code> for details.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {tickets.slice(0, 5).map((ticket) => {
              const ticketId = (ticket as any).ticketID || (ticket as any).ticketid || (ticket as any).id || 0;
              return (
                <TicketCard
                  key={ticketId}
                  ticket={ticket}
                  showCustomerId={true}
                  onClick={() => window.location.href = `/agent/tickets/${ticketId}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
