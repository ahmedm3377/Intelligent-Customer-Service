import React, { useEffect, useState } from 'react';
import { agentService } from '../../services/agentService';
import { TicketCard } from '../../components/TicketCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Ticket } from '../../types';

export const AIReferredTickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      setIsLoading(true);
      const data = await agentService.getAIReferredTickets({});
      setTickets(data);
      setError(null);
    } catch (err) {
      setError('Failed to load AI-referred tickets');
      console.error('Error loading AI-referred tickets:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTakeOver = async (ticketId: number) => {
    if (!confirm('Take over this ticket from AI?')) return;
    
    try {
      await agentService.takeOverFromAI(ticketId);
      alert('Successfully took over ticket!');
      await loadTickets();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to take over ticket');
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">🤖 AI-Referred Tickets</h1>
        <p className="text-gray-600 mt-2">
          These tickets need human review. The AI has analyzed them but needs your expertise.
        </p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {tickets.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No AI-Referred Tickets
          </h3>
          <p className="text-gray-600">
            All tickets are being handled appropriately. Great teamwork!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {tickets.map((ticket) => {
            const ticketId = (ticket as any).ticketID || (ticket as any).ticketid || (ticket as any).id || 0;
            return (
              <div key={ticketId} className="relative">
                <TicketCard
                  ticket={ticket}
                  showCustomerId={true}
                  onClick={() => window.location.href = `/agent/tickets/${ticketId}`}
                />
                <div className="absolute top-4 right-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTakeOver(ticketId);
                    }}
                    className="btn-primary text-sm"
                  >
                    ✋ Take Over
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
