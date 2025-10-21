import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ticketService } from '../../services/ticketService';
import { TicketCard } from '../../components/TicketCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Ticket } from '../../types';

type TicketStatus = 'All' | 'Open' | 'In Progress' | 'Resolved' | 'Escalated' | 'Closed';

export const CustomerTickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<TicketStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadTickets();
  }, []);

  useEffect(() => {
    filterTickets();
  }, [tickets, activeFilter, searchQuery]);

  const loadTickets = async () => {
    try {
      setIsLoading(true);
      const data = await ticketService.getMyTickets({});
      setTickets(data);
      setError(null);
    } catch (err) {
      setError('Failed to load tickets');
      console.error('Error loading tickets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filterTickets = () => {
    let filtered = tickets;

    // Filter by status
    if (activeFilter !== 'All') {
      filtered = filtered.filter(t => t.status === activeFilter);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => {
        const title = t.title || t.issueDescription || '';
        const description = t.description || t.issueDescription || '';
        // normalize ticket id (backend may use ticketID, ticketid, or id)
        const rawId = (t as any).ticketID || (t as any).ticketid || (t as any).id || '';
        return (
          title.toLowerCase().includes(query) ||
          description.toLowerCase().includes(query) ||
          rawId.toString().includes(query)
        );
      });
    }

    setFilteredTickets(filtered);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  const statusCounts = {
    Open: tickets.filter(t => t.status === 'Open').length,
    'In Progress': tickets.filter(t => t.status === 'In Progress').length,
    Resolved: tickets.filter(t => t.status === 'Resolved').length,
    Escalated: tickets.filter(t => t.status === 'Escalated').length,
    Closed: tickets.filter(t => t.status === 'Closed').length,
  };
  // All should be the sum of the above counts to ensure it includes Closed and any other statuses
  const allCount = Object.values(statusCounts).reduce((sum, v) => sum + v, 0);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <h1 className="text-3xl font-bold text-gray-800">My Tickets</h1>
        <Link to="/customer/tickets/new" className="btn-primary">
          + Create New Ticket
        </Link>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search tickets by title, description, or ID..."
          className="input-field"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        {(['All', 'Open', 'In Progress', 'Resolved', 'Escalated', 'Closed'] as TicketStatus[]).map((status) => (
          <button
            key={status}
            onClick={() => setActiveFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeFilter === status
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {status === 'All' ? `All (${allCount})` : `${status} (${(statusCounts as any)[status] || 0})`}
          </button>
        ))}
      </div>

      {/* Tickets List */}
      {filteredTickets.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {searchQuery ? 'No tickets found' : 'No tickets in this category'}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchQuery
              ? 'Try adjusting your search query'
              : 'Create a new ticket to get started'}
          </p>
          {!searchQuery && (
            <Link to="/customer/tickets/new" className="btn-primary">
              Create Ticket
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredTickets.map((ticket) => {
            const ticketId = (ticket as any).ticketID || (ticket as any).ticketid || (ticket as any).id || 0;
            const handleClick = ticketId ? () => window.location.href = `/customer/tickets/${ticketId}` : undefined;
            return (
              <TicketCard
                key={ticketId || Math.random()}
                ticket={ticket}
                onClick={handleClick}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
