import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAIChat } from '../../hooks/useAIChat';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { ChatMessage, ActionType } from '../../types';

export const AIChat: React.FC = () => {
  const navigate = useNavigate();
  const { sendMessage, loading, error, clearError } = useAIChat();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m your AI customer service assistant. How can I help you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const getActionBadgeStyle = (action: ActionType): string => {
    switch (action) {
      case 'TICKET_CREATED':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'REFERRAL_SUCCESS':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      case 'ERROR':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-blue-100 text-blue-800 border border-blue-200';
    }
  };

  const getActionIcon = (action: ActionType): string => {
    switch (action) {
      case 'TICKET_CREATED':
        return '🎫';
      case 'REFERRAL_SUCCESS':
        return '👤';
      case 'ERROR':
        return '❌';
      default:
        return '💬';
    }
  };

  const getActionText = (action: ActionType): string => {
    switch (action) {
      case 'TICKET_CREATED':
        return 'Ticket Created';
      case 'REFERRAL_SUCCESS':
        return 'Connected to Agent';
      case 'ERROR':
        return 'Error Occurred';
      case 'RESPOND':
        return 'Response';
      default:
        return action;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = input.trim();
    setInput('');
    clearError();

    try {
      const response = await sendMessage(messageText, conversationId || undefined);

      // Store conversation ID if provided in response
      if ((response as any).conversation_id) {
        setConversationId((response as any).conversation_id);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response_text,
        timestamp: new Date(),
        action: response.action_taken,
        ticketID: response.ticketID || response.ticket_id,
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Handle specific actions
      if (response.action_taken === 'TICKET_CREATED' && response.ticketID) {
        // Show success message
        setTimeout(() => {
          const confirmNavigate = window.confirm(
            `Ticket #${response.ticketID} has been created. Would you like to view it now?`
          );
          if (confirmNavigate) {
            navigate(`/customer/tickets/${response.ticketID}`);
          }
        }, 1000);
      } else if (response.action_taken === 'REFERRAL_SUCCESS') {
        // Show info about agent connection
        setTimeout(() => {
          alert('You have been connected to a human agent. They will contact you shortly.');
        }, 1000);
      }

      // If conversation is complete, optionally reset
      if (response.is_complete) {
        setConversationId(null);
      }
    } catch (err: any) {
      console.error('Error sending message:', err);
      // Error is already set by the hook
      
      // Add error message to chat
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again or contact support if the issue persists.',
        timestamp: new Date(),
        action: 'ERROR',
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleClearChat = () => {
    const confirm = window.confirm('Are you sure you want to clear the chat history?');
    if (confirm) {
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: 'Hello! I\'m your AI customer service assistant. How can I help you today?',
          timestamp: new Date(),
        },
      ]);
      setConversationId(null);
      clearError();
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={() => navigate('/customer/dashboard')}
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          ← Back to Dashboard
        </button>
        <button
          onClick={handleClearChat}
          className="text-gray-600 hover:text-gray-700 text-sm font-medium"
        >
          🗑️ Clear Chat
        </button>
      </div>

      <div className="card h-[calc(100vh-200px)] flex flex-col">
        <div className="border-b border-gray-200 pb-4 mb-4">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <span className="text-3xl">🤖</span>
            AI Assistant Chat
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Ask me anything about your account, products, or support needs. I can create tickets, answer questions, or connect you with a human agent.
          </p>
          {conversationId && (
            <div className="mt-2 text-xs text-gray-500">
              💬 Conversation ID: {conversationId}
            </div>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto mb-4 space-y-4 px-2">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-4 shadow-sm ${
                  message.role === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
                
                {/* Action Taken Badge */}
                {message.action && message.action !== 'RESPOND' && (
                  <div className="mt-3 pt-3 border-t border-opacity-20">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getActionBadgeStyle(message.action)}`}>
                      {getActionIcon(message.action)} {getActionText(message.action)}
                    </span>
                    {message.ticketID && message.action === 'TICKET_CREATED' && (
                      <button
                        onClick={() => navigate(`/customer/tickets/${message.ticketID}`)}
                        className="ml-2 text-xs text-primary-600 hover:text-primary-700 underline font-medium"
                      >
                        View Ticket #{message.ticketID}
                      </button>
                    )}
                  </div>
                )}

                <p className={`text-xs mt-2 ${message.role === 'user' ? 'text-white opacity-70' : 'text-gray-500'}`}>
                  {message.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start animate-fadeIn">
              <div className="bg-gray-100 rounded-lg p-4 shadow-sm">
                <div className="flex items-center gap-2">
                  <LoadingSpinner size="small" />
                  <span className="text-sm text-gray-600">AI is thinking...</span>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg shadow-sm">
              <div className="flex items-start gap-2">
                <span className="text-xl">⚠️</span>
                <div className="flex-1">
                  <p className="font-medium">Error</p>
                  <p className="text-sm">{error}</p>
                </div>
                <button
                  onClick={clearError}
                  className="text-red-700 hover:text-red-900"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="border-t border-gray-200 pt-4">
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
              className="flex-1 input-field resize-none"
              rows={3}
              disabled={loading}
              maxLength={1000}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn-primary self-end h-12 px-6 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <LoadingSpinner size="small" />
              ) : (
                <span className="flex items-center gap-1">
                  ➤ Send
                </span>
              )}
            </button>
          </div>
          
          <div className="flex items-center justify-between mt-3 text-sm">
            <div className="text-gray-600 space-y-1">
              <p className="flex items-center gap-1">
                💡 <span className="font-medium">Tips:</span> Be specific about your issue for better assistance
              </p>
              <p className="text-xs text-gray-500">
                • I can create support tickets automatically
                • I can answer questions about your account
                • Ask to speak with a human if you need personal assistance
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/customer/tickets/new')}
              className="text-primary-600 hover:text-primary-700 font-medium whitespace-nowrap"
            >
              Create Manual Ticket →
            </button>
          </div>
          
          <div className="mt-2 text-xs text-gray-500 text-right">
            {input.length}/1000 characters
          </div>
        </form>
      </div>
    </div>
  );
};
