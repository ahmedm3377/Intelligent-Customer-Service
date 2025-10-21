import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Ticket, Agent } from '../../types';

export const TicketOversight: React.FC = () => {
  const navigate = useNavigate();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAssignModal, setShowAssignModal] = useState<Ticket | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [ticketsData, agentsData] = await Promise.all([
        managerService.getAllTickets({ skip: 0, limit: 100 }),
        managerService.getAllAgents({ skip: 0, limit: 100 }),
      ]);
      setTickets(ticketsData);
      setAgents(agentsData.filter(a => a.isactive));
      setError(null);
    } catch (err: any) {
      setError('Failed to load data');
      console.error('Error loading data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    // Filter by status
    if (statusFilter !== 'all' && ticket.status !== statusFilter) {
      return false;
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return (
        ticket.ticketID.toString().includes(query) ||
        ticket.title?.toLowerCase().includes(query) ||
        ticket.description?.toLowerCase().includes(query) ||
        ticket.issueDescription?.toLowerCase().includes(query)
      );
    }

    return true;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
        return 'badge-warning';
      case 'in_progress':
        return 'badge-info';
      case 'resolved':
        return 'badge-success';
      case 'closed':
        return 'badge-secondary';
      case 'escalated':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/manager/dashboard')}
          className="text-primary-600 hover:text-primary-700 font-medium mb-2"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-800">Ticket Oversight</h1>
        <p className="text-gray-600 mt-1">Monitor and manage all support tickets</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
          <button onClick={loadData} className="ml-4 underline">
            Retry
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div>
            <input
              type="text"
              placeholder="Search by ticket ID, title, or description..."
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 flex-wrap">
            {[
              { value: 'all', label: 'All', matchStatus: null },
              { value: 'Open', label: 'Open', matchStatus: 'Open' },
              { value: 'In Progress', label: 'In Progress', matchStatus: 'In Progress' },
              { value: 'Escalated', label: 'Escalated', matchStatus: 'Escalated' },
              { value: 'Resolved', label: 'Resolved', matchStatus: 'Resolved' },
              { value: 'Closed', label: 'Closed', matchStatus: 'Closed' },
            ].map((statusOption) => (
              <button
                key={statusOption.value}
                onClick={() => setStatusFilter(statusOption.value)}
                className={`px-3 py-2 rounded-lg font-medium transition-colors text-sm ${
                  statusFilter === statusOption.value
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {statusOption.label} (
                {statusOption.value === 'all'
                  ? tickets.length
                  : tickets.filter((t) => t.status === statusOption.matchStatus).length}
                )
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="text-yellow-600 text-3xl mb-2">⏳</div>
          <div className="text-2xl font-bold text-gray-800">
            {tickets.filter((t) => t.status === 'Open').length}
          </div>
          <div className="text-sm text-gray-600">Open Tickets</div>
        </div>

        <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="text-blue-600 text-3xl mb-2">⚙️</div>
          <div className="text-2xl font-bold text-gray-800">
            {tickets.filter((t) => t.status === 'In Progress').length}
          </div>
          <div className="text-sm text-gray-600">In Progress</div>
        </div>

        <div className="card bg-gradient-to-br from-red-50 to-red-100 border-red-200">
          <div className="text-red-600 text-3xl mb-2">🔥</div>
          <div className="text-2xl font-bold text-gray-800">
            {tickets.filter((t) => t.status === 'Escalated').length}
          </div>
          <div className="text-sm text-gray-600">Escalated</div>
        </div>

        <div className="card bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200">
          <div className="text-gray-600 text-3xl mb-2">👤</div>
          <div className="text-2xl font-bold text-gray-800">
            {tickets.filter((t) => !t.assignedAgentID && !t.supportAgentID).length}
          </div>
          <div className="text-sm text-gray-600">Unassigned</div>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="card overflow-x-auto">
        {filteredTickets.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎫</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No tickets found</h3>
            <p className="text-gray-600">
              {searchQuery ? 'Try adjusting your search query' : 'No tickets match the selected filter'}
            </p>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assigned Agent
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTickets.map((ticket) => {
                const assignedAgent = agents.find(
                  (a) => a.supportagentid === (ticket.assignedAgentID || ticket.supportAgentID)
                );

                return (
                  <tr key={ticket.ticketID} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{ticket.ticketID}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="max-w-xs truncate">{ticket.title || ticket.issueDescription}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      ID: {ticket.customerID}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`badge ${getStatusBadgeClass(ticket.status)}`}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-gray-400">-</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {assignedAgent ? (
                        <div>
                          {assignedAgent.firstname} {assignedAgent.lastname}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">Unassigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => navigate(`/tickets/${ticket.ticketID}`)}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        View
                      </button>
                      <button
                        onClick={() => setShowAssignModal(ticket)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        {assignedAgent ? 'Reassign' : 'Assign'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Assign Agent Modal */}
      {showAssignModal && (
        <AssignAgentModal
          ticket={showAssignModal}
          agents={agents}
          onClose={() => setShowAssignModal(null)}
          onSuccess={() => {
            setShowAssignModal(null);
            loadData();
          }}
        />
      )}
    </div>
  );
};

// Assign Agent Modal Component
interface AssignAgentModalProps {
  ticket: Ticket;
  agents: Agent[];
  onClose: () => void;
  onSuccess: () => void;
}

const AssignAgentModal: React.FC<AssignAgentModalProps> = ({
  ticket,
  agents,
  onClose,
  onSuccess,
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<number | null>(
    ticket.assignedAgentID || ticket.supportAgentID || null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAssign = async () => {
    if (!selectedAgentId) {
      setError('Please select an agent');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await managerService.assignTicketToAgent(ticket.ticketID, selectedAgentId);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to assign ticket');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Assign Agent</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
            ×
          </button>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Ticket #{ticket.ticketID}:</strong> {ticket.title || ticket.issueDescription}
          </p>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select Agent <span className="text-red-500">*</span>
          </label>
          <select
            className="input-field"
            value={selectedAgentId || ''}
            onChange={(e) => setSelectedAgentId(Number(e.target.value))}
          >
            <option value="">-- Select an agent --</option>
            {agents.map((agent) => (
              <option key={agent.supportagentid} value={agent.supportagentid}>
                {agent.firstname} {agent.lastname}
                {agent.specialization ? ` (${agent.specialization})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleAssign}
            disabled={isSubmitting || !selectedAgentId}
            className="btn-primary flex-1"
          >
            {isSubmitting ? 'Assigning...' : 'Assign Agent'}
          </button>
          <button onClick={onClose} disabled={isSubmitting} className="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
