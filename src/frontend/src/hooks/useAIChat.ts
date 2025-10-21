import { useState, useCallback } from 'react';
import { aiService } from '../services/aiService';
import type { MultimodalInput, AIOutput } from '../types';

export interface UseAIChatReturn {
  sendMessage: (message: string, conversationId?: number, attachmentId?: number) => Promise<AIOutput>;
  loading: boolean;
  error: string | null;
  clearError: () => void;
}

/**
 * Custom hook for AI Chat integration
 * Handles message sending, loading states, and error management
 * 
 * @returns Object with sendMessage function, loading state, and error
 * 
 * @example
 * ```tsx
 * const { sendMessage, loading, error } = useAIChat();
 * 
 * const handleSend = async () => {
 *   try {
 *     const response = await sendMessage("Hello, I need help");
 *     console.log(response.response_text);
 *     
 *     if (response.action_taken === 'TICKET_CREATED') {
 *       navigate('/customer/tickets');
 *     }
 *   } catch (err) {
 *     console.error('Failed to send message');
 *   }
 * };
 * ```
 */
export const useAIChat = (): UseAIChatReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const sendMessage = useCallback(
    async (
      message: string,
      conversationId?: number,
      attachmentId?: number
    ): Promise<AIOutput> => {
      if (!message.trim()) {
        throw new Error('Message cannot be empty');
      }

      setLoading(true);
      setError(null);

      try {
        const payload: MultimodalInput = {
          message_text: message.trim(),
          conversation_id: conversationId,
          attachment_id: attachmentId,
        };

        const response = await aiService.sendMessage(payload);
        
        // Normalize response to ensure consistent field names
        const normalizedResponse: AIOutput = {
          response_text: response.response_text || (response as any).response || '',
          action_taken: response.action_taken || (response as any).actionTaken || 'RESPOND',
          is_complete: response.is_complete ?? false,
          ticketID: response.ticketID || (response as any).ticket_id,
        };

        setLoading(false);
        return normalizedResponse;
      } catch (err: any) {
        setLoading(false);
        
        // Handle different error scenarios
        let errorMessage = 'Failed to send message. Please try again.';
        
        if (err.response?.status === 401) {
          errorMessage = 'Session expired. Please log in again.';
          // Token expiration is handled by apiClient interceptor
        } else if (err.response?.status === 500) {
          errorMessage = 'AI service is temporarily unavailable. Please try again later.';
        } else if (err.response?.data?.detail) {
          errorMessage = err.response.data.detail;
        } else if (err.message) {
          errorMessage = err.message;
        }
        
        setError(errorMessage);
        throw new Error(errorMessage);
      }
    },
    []
  );

  return {
    sendMessage,
    loading,
    error,
    clearError,
  };
};
