import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { agentService } from '../../services/agentService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Ticket, CustomerHistory } from '../../types';

export const AgentTicketDetail: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [customerHistory, setCustomerHistory] = useState<CustomerHistory | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Action states
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [customerMessage, setCustomerMessage] = useState('');
  const [escalationReason, setEscalationReason] = useState('');
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [showCustomerHistory, setShowCustomerHistory] = useState(false);

  useEffect(() => {
    if (ticketId) {
      loadTicketDetails();
    }
  }, [ticketId]);

  const loadTicketDetails = async () => {
    try {
      setIsLoading(true);
      const ticketData = await agentService.getTicket(Number(ticketId));
      setTicket(ticketData);
      setSelectedStatus(ticketData.status);
      
      // Load customer history if we have a customer ID
      if (ticketData.customerID) {
        try {
          const history = await agentService.getCustomerHistory(ticketData.customerID);
          setCustomerHistory(history);
        } catch (err) {
          console.log('Could not load customer history:', err);
        }
      }
      
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load ticket details');
      console.error('Error loading ticket:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!ticket || !selectedStatus) return;
    
    try {
      setIsUpdating(true);
      await agentService.updateTicketStatus(ticket.ticketID, {
        status: selectedStatus,
        resolution_notes: resolutionNotes || undefined
      });
      alert('Ticket status updated successfully!');
      await loadTicketDetails();
      setResolutionNotes('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update ticket status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleResolveTicket = async () => {
    if (!ticket || !resolutionNotes.trim()) {
      alert('Please provide resolution notes');
      return;
    }
    
    try {
      setIsUpdating(true);
      await agentService.resolveTicket(ticket.ticketID, resolutionNotes);
      alert('Ticket resolved successfully!');
      await loadTicketDetails();
      setResolutionNotes('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to resolve ticket');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddInternalNote = async () => {
    if (!ticket || !internalNote.trim()) return;
    
    try {
      setIsUpdating(true);
      await agentService.addInternalNote(ticket.ticketID, internalNote);
      alert('Internal note added successfully!');
      setInternalNote('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to add internal note');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSendMessage = async () => {
    if (!ticket || !customerMessage.trim()) return;
    
    try {
      setIsUpdating(true);
      await agentService.communicateWithCustomer(ticket.ticketID, customerMessage);
      alert('Message sent to customer!');
      setCustomerMessage('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to send message');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleEscalate = async () => {
    if (!ticket || !escalationReason.trim()) {
      alert('Please provide an escalation reason');
      return;
    }
    
    try {
      setIsUpdating(true);
      await agentService.escalateToManager(ticket.ticketID, escalationReason);
      alert('Ticket escalated to manager!');
      await loadTicketDetails();
      setEscalationReason('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to escalate ticket');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAIAssist = async () => {
    if (!ticket || !aiQuery.trim()) {
      alert('Please enter a query for AI assistance');
      return;
    }
    
    try {
      setIsUpdating(true);
      const response = await agentService.requestAIAssistance(ticket.ticketID, aiQuery);
      setAiResponse(response.aiResponse);
      setAiQuery('');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to get AI assistance');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleTakeOver = async () => {
    if (!ticket) return;
    
    if (!confirm('Take over this ticket from AI?')) return;
    
    try {
      setIsUpdating(true);
      await agentService.takeOverFromAI(ticket.ticketID);
      alert('Successfully took over ticket from AI!');
      await loadTicketDetails();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to take over ticket');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !ticket) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error || 'Ticket not found'}
        </div>
        <button onClick={() => navigate('/agent/tickets')} className="btn-secondary mt-4">
          ← Back to Tickets
        </button>
      </div>
    );
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'Resolved':
      case 'Closed':
        return 'badge-success';
      case 'In Progress':
        return 'badge-info';
      case 'Escalated':
      case 'AI Referred':
        return 'badge-warning';
      case 'Open':
      default:
        return 'badge-danger';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <button onClick={() => navigate('/agent/tickets')} className="text-primary-600 hover:text-primary-700 mb-4">
          ← Back to Tickets
        </button>
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Ticket #{ticket.ticketID}</h1>
            <p className="text-gray-600 mt-1">Created: {new Date(ticket.createdAt).toLocaleString()}</p>
          </div>
          <span className={getStatusBadgeColor(ticket.status)}>{ticket.status}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ticket Details */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Issue Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{ticket.issueDescription || ticket.description}</p>
            
            {ticket.aiResponse && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded">
                <h3 className="font-semibold text-blue-900 mb-2">AI Analysis</h3>
                <p className="text-blue-800">{ticket.aiResponse}</p>
                {ticket.aiConfidenceScore && (
                  <p className="text-sm text-blue-600 mt-2">
                    Confidence: {(ticket.aiConfidenceScore * 100).toFixed(0)}%
                  </p>
                )}
              </div>
            )}

            {ticket.status === 'AI Referred' && (
              <button
                onClick={handleTakeOver}
                disabled={isUpdating}
                className="btn-primary mt-4"
              >
                ✋ Take Over from AI
              </button>
            )}
          </div>

          {/* Update Status */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Update Ticket Status</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="input-field"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Escalated">Escalated</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Resolution Notes (optional)
                </label>
                <textarea
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  className="input-field"
                  rows={3}
                  placeholder="Add notes about status change..."
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleUpdateStatus}
                  disabled={isUpdating || selectedStatus === ticket.status}
                  className="btn-primary"
                >
                  Update Status
                </button>
                <button
                  onClick={handleResolveTicket}
                  disabled={isUpdating || !resolutionNotes.trim()}
                  className="btn-success"
                >
                  ✅ Resolve Ticket
                </button>
              </div>
            </div>
          </div>

          {/* Internal Notes */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Internal Notes (Agent Only)</h2>
            <textarea
              value={internalNote}
              onChange={(e) => setInternalNote(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Add internal notes (not visible to customer)..."
            />
            <button
              onClick={handleAddInternalNote}
              disabled={isUpdating || !internalNote.trim()}
              className="btn-secondary mt-2"
            >
              Add Internal Note
            </button>
          </div>

          {/* Customer Communication */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Send Message to Customer</h2>
            <textarea
              value={customerMessage}
              onChange={(e) => setCustomerMessage(e.target.value)}
              className="input-field"
              rows={4}
              placeholder="Type your message to the customer..."
            />
            <button
              onClick={handleSendMessage}
              disabled={isUpdating || !customerMessage.trim()}
              className="btn-primary mt-2"
            >
              📧 Send Message
            </button>
          </div>

          {/* AI Assistance */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">🤖 Request AI Assistance</h2>
            <textarea
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Ask AI for help (e.g., 'How do I process a refund?')..."
            />
            <button
              onClick={handleAIAssist}
              disabled={isUpdating || !aiQuery.trim()}
              className="btn-secondary mt-2"
            >
              Get AI Help
            </button>
            
            {aiResponse && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded">
                <h3 className="font-semibold text-green-900 mb-2">AI Response:</h3>
                <p className="text-green-800 whitespace-pre-wrap">{aiResponse}</p>
              </div>
            )}
          </div>

          {/* Escalation */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Escalate to Manager</h2>
            <textarea
              value={escalationReason}
              onChange={(e) => setEscalationReason(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="Explain why this ticket needs manager attention..."
            />
            <button
              onClick={handleEscalate}
              disabled={isUpdating || !escalationReason.trim()}
              className="btn-warning mt-2"
            >
              ⬆️ Escalate
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Customer Information</h2>
            <div className="space-y-2 text-sm">
              <div>
                <span className="text-gray-600">Customer ID:</span>
                <span className="ml-2 font-medium">#{ticket.customerID}</span>
              </div>
              {customerHistory && (
                <>
                  <div>
                    <span className="text-gray-600">Name:</span>
                    <span className="ml-2 font-medium">{customerHistory.customer.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Email:</span>
                    <span className="ml-2 font-medium">{customerHistory.customer.email}</span>
                  </div>
                  <div className="pt-2 border-t">
                    <button
                      onClick={() => setShowCustomerHistory(!showCustomerHistory)}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                    >
                      {showCustomerHistory ? '▼' : '▶'} View Ticket History ({customerHistory.total_tickets})
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Customer History */}
          {showCustomerHistory && customerHistory && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-4">Ticket History</h2>
              <div className="space-y-3">
                {customerHistory.ticket_history.map((historyTicket) => (
                  <div
                    key={historyTicket.ticket_id}
                    className="p-3 bg-gray-50 rounded border border-gray-200"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-medium text-sm">#{historyTicket.ticket_id}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        historyTicket.status === 'Resolved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {historyTicket.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2">{historyTicket.issue}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(historyTicket.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
            <div className="space-y-2">
              <button
                onClick={() => navigate('/agent/knowledge-base')}
                className="w-full btn-secondary text-sm"
              >
                📚 Search Knowledge Base
              </button>
              <button
                onClick={loadTicketDetails}
                className="w-full btn-secondary text-sm"
              >
                🔄 Refresh Ticket
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
