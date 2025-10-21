import React from 'react';
import type { Ticket } from '../types';

interface TicketCardProps {
  ticket: Ticket;
  onClick?: () => void;
  showCustomerId?: boolean;
  showAgentId?: boolean;
}

export const TicketCard: React.FC<TicketCardProps> = ({
  ticket,
  onClick,
  showCustomerId = false,
  showAgentId = false
}) => {
  // Handle different field name cases from backend
  const ticketId = (ticket as any).ticketID || (ticket as any).ticketid || 0;
  const customerId = (ticket as any).customerID || (ticket as any).customerid || 0;
  const supportAgentId = (ticket as any).supportAgentID || (ticket as any).supportagentid || (ticket as any).assignedAgentID;
  const issueDesc = ticket.issueDescription || ticket.description || (ticket as any).issuedescription || 'No description';
  const createdAt = ticket.createdAt || (ticket as any).createdat || new Date().toISOString();
  const resolvedAt = ticket.resolvedAt || (ticket as any).resolvedat;
  const status = ticket.status || 'Open';

  const getStatusColor = (status: string) => {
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
    <div
      className={`card hover:shadow-lg transition-shadow ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Ticket #{ticketId}
          </h3>
          <p className="text-sm text-gray-500">
            Created: {new Date(createdAt).toLocaleDateString()}
          </p>
        </div>
        <span className={`${getStatusColor(status)}`}>
          {status}
        </span>
      </div>

      <p className="text-gray-700 mb-3 line-clamp-2">
        {issueDesc}
      </p>

      <div className="flex justify-between items-center text-sm text-gray-600">
        <div>
          {showCustomerId && (
            <span className="mr-4">Customer: #{customerId}</span>
          )}
          {showAgentId && supportAgentId && (
            <span>Agent: #{supportAgentId}</span>
          )}
        </div>
        {resolvedAt && (
          <span className="text-green-600">
            Resolved: {new Date(resolvedAt).toLocaleDateString()}
          </span>
        )}
      </div>
    </div>
  );
};
