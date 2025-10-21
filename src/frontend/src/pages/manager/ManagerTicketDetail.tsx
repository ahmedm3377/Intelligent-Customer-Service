import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { TicketDetailResponse, CustomerTicketsResponse } from '../../types';

export const ManagerTicketDetail: React.FC = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const [ticketDetail, setTicketDetail] = useState<TicketDetailResponse | null>(null);
  const [customerTickets, setCustomerTickets] = useState<CustomerTicketsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCustomerTickets, setShowCustomerTickets] = useState(false);

  useEffect(() => {
    if (ticketId) {
      loadTicketDetail(parseInt(ticketId));
    }
  }, [ticketId]);

  const loadTicketDetail = async (id: number) => {
    try {
      setIsLoading(true);
      const data = await managerService.getTicketDetails(id);
      setTicketDetail(data);
      setError(null);
    } catch (err: any) {
      setError(
        err.response?.status === 404
          ? 'Ticket not found'
          : 'Failed to load ticket details'
      );
      console.error('Error loading ticket:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadCustomerTickets = async (customerId: number) => {
    try {
      const data = await managerService.getCustomerTickets(customerId);
      setCustomerTickets(data);
      setShowCustomerTickets(true);
    } catch (err: any) {
      console.error('Error loading customer tickets:', err);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !ticketDetail) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {error || 'Ticket not found'}
          </h2>
          <button onClick={() => navigate('/manager/tickets')} className="btn-primary mt-4">
            ← Back to Tickets
          </button>
        </div>
      </div>
    );
  }

  const { ticket, customer, agent, aiResponses, attachments } = ticketDetail;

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
      case 'Closed':
        return 'bg-gray-100 text-gray-800';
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

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/manager/tickets')}
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          ← Back to Ticket Oversight
        </button>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Ticket Header */}
        <div className="card mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-800">
                  Ticket #{ticket.ticketID}
                </h1>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                    ticket.status
                  )}`}
                >
                  {ticket.status}
                </span>
              </div>
              <p className="text-gray-600">Manager Oversight View</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
            <div>
              <p className="text-sm font-semibold text-gray-600">Created</p>
              <p className="text-gray-800">{formatDate(ticket.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">Resolved</p>
              <p className="text-gray-800">
                {ticket.resolvedAt ? formatDate(ticket.resolvedAt) : 'Not resolved'}
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600">Assigned To</p>
              <p className="text-gray-800">
                {agent
                  ? `${agent.firstname} ${agent.lastname} (${agent.specialization || 'General'})`
                  : 'Unassigned'}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Ticket Description */}
            <div className="card">
              <h2 className="text-xl font-bold text-gray-800 mb-4">Issue Description</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-wrap">{ticket.issueDescription}</p>
              </div>
            </div>

            {/* AI Responses */}
            {aiResponses && aiResponses.length > 0 && (
              <div className="card bg-blue-50 border border-blue-200">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  🤖 AI Responses ({aiResponses.length})
                </h2>
                <div className="space-y-4">
                  {aiResponses.map((response) => (
                    <div
                      key={response.responseID}
                      className="bg-white rounded-lg p-4 border border-blue-100"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-blue-800">
                            Response #{response.responseID}
                          </span>
                          {response.confidenceScore && (
                            <span
                              className={`text-xs px-2 py-1 rounded ${
                                response.confidenceScore >= 0.8
                                  ? 'bg-green-100 text-green-800'
                                  : response.confidenceScore >= 0.6
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {(response.confidenceScore * 100).toFixed(1)}% confidence
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-600">
                          {formatDate(response.timestamp)}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm whitespace-pre-wrap">
                        {response.generatedText}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Attachments */}
            {attachments && attachments.length > 0 && (
              <div className="card">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                  📎 Attachments ({attachments.length})
                </h2>
                <div className="space-y-3">
                  {attachments.map((attachment) => (
                    <div
                      key={attachment.attachmentID}
                      className="border border-gray-200 rounded-lg p-4"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">
                          {attachment.fileType.includes('image')
                            ? '🖼️'
                            : attachment.fileType.includes('audio')
                            ? '🎵'
                            : attachment.fileType.includes('video')
                            ? '🎥'
                            : '📄'}
                        </span>
                        <div className="flex-1">
                          <p className="font-medium text-gray-800">
                            {attachment.filePath.split('/').pop()}
                          </p>
                          <p className="text-sm text-gray-600">{attachment.fileType}</p>
                        </div>
                      </div>
                      {attachment.transcriptionText && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-sm font-semibold text-gray-700 mb-1">
                            Transcription:
                          </p>
                          <p className="text-sm text-gray-600">{attachment.transcriptionText}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Customer Information */}
            {customer && (
              <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4">👤 Customer Info</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Name</p>
                    <p className="text-gray-800">
                      {customer.firstName} {customer.lastName}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Email</p>
                    <p className="text-gray-800 text-sm break-all">{customer.email}</p>
                  </div>
                  {customer.phone && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600">Phone</p>
                      <p className="text-gray-800">{customer.phone}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Customer ID</p>
                    <p className="text-gray-800">#{customer.customerID}</p>
                  </div>
                  <button
                    onClick={() => loadCustomerTickets(customer.customerID)}
                    className="btn-secondary w-full mt-2"
                  >
                    View All Customer Tickets
                  </button>
                </div>
              </div>
            )}

            {/* Agent Information */}
            {agent && (
              <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4">👨‍💼 Assigned Agent</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Name</p>
                    <p className="text-gray-800">
                      {agent.firstname} {agent.lastname}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Email</p>
                    <p className="text-gray-800 text-sm break-all">{agent.email}</p>
                  </div>
                  {agent.specialization && (
                    <div>
                      <p className="text-sm font-semibold text-gray-600">Specialization</p>
                      <p className="text-gray-800">{agent.specialization}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Agent ID</p>
                    <p className="text-gray-800">#{agent.supportagentid}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="card bg-gray-50">
              <h3 className="text-lg font-bold text-gray-800 mb-4">⚡ Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/manager/tickets')}
                  className="btn-secondary w-full"
                >
                  📋 All Tickets
                </button>
                <button
                  onClick={() => navigate('/manager/dashboard')}
                  className="btn-secondary w-full"
                >
                  📊 Dashboard
                </button>
                {agent && (
                  <button
                    onClick={() => navigate('/manager/agents')}
                    className="btn-secondary w-full"
                  >
                    👥 Manage Agents
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Customer Tickets Modal */}
        {showCustomerTickets && customerTickets && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">
                      {customerTickets.customer.firstName} {customerTickets.customer.lastName}'s
                      Tickets
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">
                      {customerTickets.customer.email} • Total: {customerTickets.total} tickets
                    </p>
                  </div>
                  <button
                    onClick={() => setShowCustomerTickets(false)}
                    className="text-gray-500 hover:text-gray-700 text-3xl leading-none"
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="p-6">
                {customerTickets.tickets.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🎫</div>
                    <p className="text-gray-600">No tickets found for this customer</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {customerTickets.tickets.map((t) => (
                      <div
                        key={t.ticketID}
                        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-800">
                                Ticket #{t.ticketID}
                              </span>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                  t.status
                                )}`}
                              >
                                {t.status}
                              </span>
                              {t.ticketID === ticket.ticketID && (
                                <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                                  Current
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {t.issueDescription}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              Created: {formatDate(t.createdAt)}
                              {t.resolvedAt && ` • Resolved: ${formatDate(t.resolvedAt)}`}
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setShowCustomerTickets(false);
                              navigate(`/manager/tickets/${t.ticketID}`);
                            }}
                            className="btn-primary text-sm ml-4"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
