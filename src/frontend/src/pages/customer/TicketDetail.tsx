import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ticketService } from '../../services/ticketService';
import { managerService } from '../../services/managerService';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Ticket } from '../../types';

export const TicketDetail: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ticketId) {
      loadTicket(parseInt(ticketId));
    }
  }, [ticketId]);

  const loadTicket = async (id: number) => {
    try {
      setIsLoading(true);
      
      // Use appropriate service based on user role
      let data: any;
      if (user?.role === 'manager') {
        // Manager uses the detailed endpoint which returns nested structure
        const detailResponse = await managerService.getTicketDetails(id);
        // Transform to Ticket format for compatibility
        data = {
          ticketID: detailResponse.ticket.ticketID,
          customerID: detailResponse.ticket.customerID,
          supportAgentID: detailResponse.ticket.supportAgentID,
          issueDescription: detailResponse.ticket.issueDescription,
          description: detailResponse.ticket.issueDescription,
          status: detailResponse.ticket.status,
          createdAt: detailResponse.ticket.createdAt,
          resolvedAt: detailResponse.ticket.resolvedAt,
          // Add customer and agent info if available
          customerName: detailResponse.customer 
            ? `${detailResponse.customer.firstName} ${detailResponse.customer.lastName}`
            : undefined,
          agentName: detailResponse.agent
            ? `${detailResponse.agent.firstname} ${detailResponse.agent.lastname}`
            : undefined,
        };
      } else {
        // Customer or agent uses their respective endpoints
        data = await ticketService.getTicketById(id);
        
        // Normalize field names (backend might use different casing)
        if (data) {
          data.ticketID = data.ticketID || data.ticketid || data.id;
          data.description = data.description || data.issueDescription || data.issuedescription;
          data.issueDescription = data.issueDescription || data.description;
          data.createdAt = data.createdAt || data.createdat || data.created_at;
          data.updatedAt = data.updatedAt || data.updatedat || data.updated_at;
          data.supportAgentID = data.supportAgentID || data.supportagentid || data.support_agent_id;
          data.assignedAgentID = data.assignedAgentID || data.assignedagentid || data.assigned_agent_id || data.supportAgentID;
        }
      }
      
      setTicket(data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.status === 404 
        ? 'Ticket not found' 
        : 'Failed to load ticket details');
      console.error('Error loading ticket:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !ticket) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{error || 'Ticket not found'}</h2>
          <button
            onClick={() => {
              if (user?.role === 'manager') {
                navigate('/manager/tickets');
              } else if (user?.role === 'agent') {
                navigate('/agent/dashboard');
              } else {
                navigate('/customer/tickets');
              }
            }}
            className="btn-primary mt-4"
          >
            ← Back to Tickets
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-100 text-blue-800';
      case 'In Progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'Resolved':
        return 'bg-green-100 text-green-800';
      case 'Escalated':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getBackUrl = () => {
    if (user?.role === 'manager') {
      return '/manager/tickets';
    } else if (user?.role === 'agent') {
      return '/agent/dashboard';
    } else {
      return '/customer/tickets';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate(getBackUrl())}
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          ← Back to Tickets
        </button>
      </div>

      <div className="max-w-4xl mx-auto">
        {/* Ticket Header */}
        <div className="card mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-800">
                  {ticket.title || 'Support Ticket'}
                </h1>
                <span className={`badge ${getStatusColor(ticket.status)}`}>
                  {ticket.status}
                </span>
              </div>
              <p className="text-gray-600">
                Ticket #{ticket.ticketID}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
            <div>
              <p className="text-sm font-semibold text-gray-600">Created</p>
              <p className="text-gray-800">{formatDate(ticket.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">Last Updated</p>
              <p className="text-gray-800">{formatDate(ticket.updatedAt || ticket.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">Assigned To</p>
              <p className="text-gray-800">
                {ticket.assignedAgentID || ticket.supportAgentID 
                  ? `Agent #${ticket.assignedAgentID || ticket.supportAgentID}` 
                  : 'Unassigned'}
              </p>
            </div>
          </div>
        </div>

        {/* Ticket Description */}
        <div className="card mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Description</h2>
          <div className="prose max-w-none">
            <p className="text-gray-700 whitespace-pre-wrap">
              {ticket.description || ticket.issueDescription}
            </p>
          </div>
        </div>

        {/* AI Response Section */}
        {ticket.aiResponse && (
          <div className="card mb-6 bg-blue-50 border border-blue-200">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🤖</span>
              <h2 className="text-xl font-bold text-blue-900">AI Assistant Response</h2>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-gray-700 whitespace-pre-wrap">{ticket.aiResponse}</p>
              {ticket.aiConfidenceScore !== undefined && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    Confidence Score: <span className="font-semibold">{(ticket.aiConfidenceScore * 100).toFixed(1)}%</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Internal Notes (if visible to customer) */}
        {ticket.internalNotes && (
          <div className="card mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Support Notes</h2>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-700 whitespace-pre-wrap">{ticket.internalNotes}</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="card bg-gray-50">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Need More Help?</h2>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/customer/ai-chat')}
              className="btn-secondary"
            >
              💬 Chat with AI
            </button>
            <button
              onClick={() => navigate('/customer/tickets/new')}
              className="btn-secondary"
            >
              + Create New Ticket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
