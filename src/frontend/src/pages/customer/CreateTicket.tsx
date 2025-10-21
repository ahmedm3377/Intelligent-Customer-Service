import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketService } from '../../services/ticketService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const CreateTicket: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.title.trim()) {
      setError('Please enter a ticket title');
      return;
    }
    if (!formData.description.trim()) {
      setError('Please enter a ticket description');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      
      const newTicket = await ticketService.createTicket({
        issueDescription: `${formData.title.trim()}\n\n${formData.description.trim()}`,
      });

      // Normalize ticket ID (backend might use different casing)
      const ticketId = (newTicket as any).ticketID || (newTicket as any).ticketid || (newTicket as any).id;
      
      console.log('✅ Ticket created:', newTicket);
      console.log('🔑 Ticket ID:', ticketId);
      
      if (ticketId) {
        // Redirect to the new ticket
        navigate(`/customer/tickets/${ticketId}`);
      } else {
        // Fallback: redirect to tickets list if ID not found
        console.warn('⚠️ No ticket ID found in response, redirecting to tickets list');
        navigate('/customer/tickets');
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create ticket. Please try again.');
      console.error('Error creating ticket:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => navigate('/customer/dashboard')}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            ← Back to Dashboard
          </button>
        </div>

        <div className="card">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">
            Create New Support Ticket
          </h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-gray-700 mb-2">
                Ticket Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                className="input-field"
                placeholder="Brief description of your issue"
                value={formData.title}
                onChange={handleChange}
                disabled={isSubmitting}
                maxLength={200}
              />
              <p className="text-sm text-gray-600 mt-1">
                {formData.title.length}/200 characters
              </p>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="description"
                name="description"
                rows={8}
                className="input-field resize-none"
                placeholder="Please provide detailed information about your issue..."
                value={formData.description}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              <p className="text-sm text-gray-600 mt-1">
                Be as detailed as possible to help us resolve your issue faster
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">💡 Tips for a better ticket:</h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Describe the problem clearly and concisely</li>
                <li>Include steps to reproduce the issue if applicable</li>
                <li>Mention any error messages you received</li>
                <li>Specify when the issue started</li>
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="small" />
                    Creating Ticket...
                  </>
                ) : (
                  '✓ Create Ticket'
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/customer/dashboard')}
                disabled={isSubmitting}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Alternative Option */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-gray-600 mb-3">
              Need immediate assistance?
            </p>
            <button
              onClick={() => navigate('/customer/ai-chat')}
              className="btn-secondary"
              disabled={isSubmitting}
            >
              💬 Chat with AI Assistant
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
