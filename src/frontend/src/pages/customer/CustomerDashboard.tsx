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
      console.log('📋 Customer tickets loaded:', data);
      console.log('📋 First ticket structure:', data[0]);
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

  const openTickets = tickets.filter(t => t.status === 'Open').length;
  const inProgressTickets = tickets.filter(t => t.status === 'In Progress').length;
  const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">
          Customer Dashboard
        </h1>
        <div className="flex gap-3">
          <Link to="/customer/tickets/new" className="btn-primary">
            + Create New Ticket
          </Link>
          <Link to="/customer/ai-chat" className="btn-secondary">
            💬 Chat with AI
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
            Total Tickets
          </h3>
          <p className="text-4xl font-bold text-primary-600 mt-2">
            {tickets.length}
          </p>
        </div>
        <div className="card hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
            Open
          </h3>
          <p className="text-4xl font-bold text-blue-600 mt-2">
            {openTickets}
          </p>
        </div>
        <div className="card hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
            In Progress
          </h3>
          <p className="text-4xl font-bold text-yellow-600 mt-2">
            {inProgressTickets}
          </p>
        </div>
        <div className="card hover:shadow-lg transition-shadow">
          <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
            Resolved
          </h3>
          <p className="text-4xl font-bold text-green-600 mt-2">
            {resolvedTickets}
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
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No tickets yet
            </h3>
            <p className="text-gray-600 mb-6">
              Create your first support ticket or chat with our AI assistant
            </p>
            <div className="flex gap-3 justify-center">
              <Link to="/customer/tickets/new" className="btn-primary">
                Create Ticket
              </Link>
              <Link to="/customer/ai-chat" className="btn-secondary">
                Chat with AI
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {tickets.map((ticket) => {
              // Handle different field name cases from backend
              const ticketId = (ticket as any).ticketID || (ticket as any).ticketid;
              
              return (
                <TicketCard
                  key={ticketId}
                  ticket={ticket}
                  onClick={() => window.location.href = `/customer/tickets/${ticketId}`}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
