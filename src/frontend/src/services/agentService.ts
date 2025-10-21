import apiClient from './api';
import type { 
  Agent, 
  AgentCreate, 
  AgentUpdate, 
  PaginationParams,
  Ticket,
  TicketStatusUpdate,
  CustomerHistory,
  AIFeedback,
  AIRating
} from '../types';

// Knowledge Base Types
export interface KnowledgeBaseResult {
  id: string;
  title: string;
  content: string;
  category: string;
  url: string;
}

export interface KnowledgeBaseSearchResponse {
  query: string;
  results: KnowledgeBaseResult[];
}

export interface AIAssistanceResponse {
  success: boolean;
  aiResponse: string;
  confidence: number;
  sources: string[];
}

export interface CommunicationResponse {
  success: boolean;
  message: string;
  timestamp: string;
}

export interface SuccessResponse {
  success: boolean;
  message: string;
  [key: string]: any;
}

export const agentService = {
  // ==================== Manager Operations ====================
  async createAgent(data: AgentCreate): Promise<Agent> {
    const response = await apiClient.post<Agent>('/manager/agents', data);
    return response.data;
  },

  async getAgent(agentId: number): Promise<Agent> {
    const response = await apiClient.get<Agent>(`/manager/agents/${agentId}`);
    return response.data;
  },

  async getAllAgents(params?: PaginationParams & { active_only?: boolean }): Promise<Agent[]> {
    const response = await apiClient.get<Agent[]>('/manager/agents', { params });
    return response.data;
  },

  async updateAgent(agentId: number, data: AgentUpdate): Promise<Agent> {
    const response = await apiClient.put<Agent>(`/manager/agents/${agentId}`, data);
    return response.data;
  },

  async deleteAgent(agentId: number): Promise<void> {
    await apiClient.delete(`/manager/agents/${agentId}`);
  },

  // ==================== Core Ticket Management ====================
  
  // Get all tickets assigned to the authenticated agent
  async getMyTickets(params?: { 
    skip?: number; 
    limit?: number; 
    status_filter?: string 
  }): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/agent/tickets', { params });
    return response.data;
  },

  // Get detailed information about a specific ticket
  async getTicket(ticketId: number): Promise<Ticket> {
    const response = await apiClient.get<Ticket>(`/agent/tickets/${ticketId}`);
    return response.data;
  },

  // Update ticket status with optional resolution notes
  async updateTicketStatus(ticketId: number, data: TicketStatusUpdate): Promise<SuccessResponse> {
    const response = await apiClient.put<SuccessResponse>(
      `/agent/tickets/${ticketId}/status`,
      data
    );
    return response.data;
  },

  // Resolve a ticket (requires resolution notes)
  async resolveTicket(ticketId: number, resolutionNotes: string): Promise<SuccessResponse> {
    const response = await apiClient.post<SuccessResponse>(
      `/agent/tickets/${ticketId}/resolve`,
      {
        status: 'Resolved',
        resolution_notes: resolutionNotes
      }
    );
    return response.data;
  },

  // Add an internal note (agent-only, not visible to customer)
  async addInternalNote(ticketId: number, note: string): Promise<SuccessResponse> {
    const response = await apiClient.post<SuccessResponse>(
      `/agent/tickets/${ticketId}/notes`,
      { note }
    );
    return response.data;
  },

  // Send a message to the customer
  async communicateWithCustomer(
    ticketId: number, 
    message: string
  ): Promise<CommunicationResponse> {
    const response = await apiClient.post<CommunicationResponse>(
      `/agent/tickets/${ticketId}/communicate`,
      { message }
    );
    return response.data;
  },

  // ==================== AI Collaboration ====================

  // Get tickets that have been referred by AI for human review
  async getAIReferredTickets(params?: { skip?: number; limit?: number }): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/agent/tickets/ai-referred', { params });
    return response.data;
  },

  // Take over a ticket from AI
  async takeOverFromAI(ticketId: number): Promise<SuccessResponse> {
    const response = await apiClient.post<SuccessResponse>(
      `/agent/tickets/${ticketId}/takeover`
    );
    return response.data;
  },

  // Escalate ticket to manager
  async escalateToManager(ticketId: number, reason: string): Promise<SuccessResponse> {
    const response = await apiClient.post<SuccessResponse>(
      `/agent/tickets/${ticketId}/escalate`,
      { escalation_reason: reason }
    );
    return response.data;
  },

  // Request AI assistance for a ticket
  async requestAIAssistance(
    ticketId: number, 
    query: string
  ): Promise<AIAssistanceResponse> {
    const response = await apiClient.post<AIAssistanceResponse>(
      `/agent/tickets/${ticketId}/ai-assist`,
      { query }
    );
    return response.data;
  },

  // ==================== Information Retrieval ====================

  // Get complete customer history including all tickets
  async getCustomerHistory(customerId: number): Promise<CustomerHistory> {
    const response = await apiClient.get<CustomerHistory>(
      `/agent/customers/${customerId}/history`
    );
    return response.data;
  },

  // Search knowledge base for solutions
  async searchKnowledgeBase(query: string): Promise<KnowledgeBaseSearchResponse> {
    const response = await apiClient.get<KnowledgeBaseSearchResponse>(
      '/agent/knowledge-base/search',
      { params: { query } }
    );
    return response.data;
  },

  // ==================== AI Feedback & Rating ====================

  // Provide feedback on AI response
  async provideAIFeedback(aiResponseId: number, feedback: AIFeedback): Promise<SuccessResponse> {
    const response = await apiClient.post<SuccessResponse>(
      `/agent/ai-responses/${aiResponseId}/feedback`,
      feedback
    );
    return response.data;
  },

  // Correct an AI response
  async correctAIResponse(
    aiResponseId: number, 
    correctedResponse: string,
    notes?: string
  ): Promise<SuccessResponse> {
    const response = await apiClient.post<SuccessResponse>(
      `/agent/ai-responses/${aiResponseId}/correct`,
      {
        feedback_type: 'incorrect',
        feedback_notes: notes || 'Correction provided',
        corrected_response: correctedResponse
      }
    );
    return response.data;
  },

  // Rate an AI response (1-5 scale)
  async rateAIResponse(aiResponseId: number, rating: AIRating): Promise<SuccessResponse> {
    const response = await apiClient.post<SuccessResponse>(
      `/agent/ai-responses/${aiResponseId}/rate`,
      rating
    );
    return response.data;
  },

  // ==================== Agent Profile Management ====================

  // Get authenticated agent's profile
  async getMyProfile(): Promise<Agent> {
    const response = await apiClient.get<Agent>('/agent/profile');
    return response.data;
  },

  // Update authenticated agent's profile
  async updateMyProfile(data: Partial<Agent>): Promise<SuccessResponse> {
    const response = await apiClient.put<SuccessResponse>('/agent/profile', data);
    return response.data;
  }
};
