import apiClient from './api';
import type {
  Ticket,
  TicketCreate,
  TicketStatusUpdate,
  TicketEscalation,
  InternalNote,
  CustomerCommunication,
  AIAssistanceRequest,
  PaginationParams
} from '../types';

export const ticketService = {
  // Customer Ticket Operations
  async createTicket(data: TicketCreate): Promise<Ticket> {
    const response = await apiClient.post<Ticket>('/tickets', data);
    return response.data;
  },

  async getMyTickets(params?: PaginationParams): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/tickets', { params });
    return response.data;
  },

  async getTicketById(ticketId: number): Promise<Ticket> {
    const response = await apiClient.get<Ticket>(`/tickets/${ticketId}`);
    return response.data;
  },

  // Agent Ticket Operations
  async getAgentTickets(params?: PaginationParams & { status_filter?: string }): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/agent/tickets', { params });
    return response.data;
  },

  async getAgentTicketDetails(ticketId: number): Promise<Ticket> {
    const response = await apiClient.get<Ticket>(`/agent/tickets/${ticketId}`);
    return response.data;
  },

  async updateTicketStatus(ticketId: number, data: TicketStatusUpdate): Promise<any> {
    const response = await apiClient.put(`/agent/tickets/${ticketId}/status`, data);
    return response.data;
  },

  async resolveTicket(ticketId: number, resolutionNotes: string): Promise<any> {
    const response = await apiClient.post(`/agent/tickets/${ticketId}/resolve`, {
      status: 'Resolved',
      resolution_notes: resolutionNotes
    });
    return response.data;
  },

  async addInternalNote(ticketId: number, note: InternalNote): Promise<any> {
    const response = await apiClient.post(`/agent/tickets/${ticketId}/notes`, note);
    return response.data;
  },

  async communicateWithCustomer(ticketId: number, data: CustomerCommunication): Promise<any> {
    const response = await apiClient.post(`/agent/tickets/${ticketId}/communicate`, data);
    return response.data;
  },

  // AI Collaboration
  async getAIReferredTickets(params?: PaginationParams): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/agent/tickets/ai-referred', { params });
    return response.data;
  },

  async takeOverFromAI(ticketId: number): Promise<any> {
    const response = await apiClient.post(`/agent/tickets/${ticketId}/takeover`);
    return response.data;
  },

  async escalateToManager(ticketId: number, data: TicketEscalation): Promise<any> {
    const response = await apiClient.post(`/agent/tickets/${ticketId}/escalate`, data);
    return response.data;
  },

  async requestAIAssistance(ticketId: number, data: AIAssistanceRequest): Promise<any> {
    const response = await apiClient.post(`/agent/tickets/${ticketId}/ai-assist`, data);
    return response.data;
  },

  // Manager Ticket Operations
  async getAllTickets(params?: PaginationParams & { status_filter?: string }): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/manager/tickets', { params });
    return response.data;
  },

  async getEscalatedTickets(params?: PaginationParams): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/manager/tickets/escalated', { params });
    return response.data;
  },

  async assignTicketToAgent(ticketId: number, agentId: number): Promise<any> {
    const response = await apiClient.post(`/manager/tickets/${ticketId}/assign/${agentId}`);
    return response.data;
  }
};
