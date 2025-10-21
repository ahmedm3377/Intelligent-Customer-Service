import apiClient from './api';
import type {
  Agent,
  AgentCreate,
  AgentUpdate,
  Ticket,
  PerformanceMetrics,
  AgentPerformance,
  ToolConfiguration,
  ToolToggle,
  ToolResponse,
  TicketAssignmentResponse,
  AIResponse,
  PaginationParams,
  TicketDetailResponse,
  CustomerTicketsResponse,
} from '../types';

export const managerService = {
  // Agent Management
  async getAllAgents(params?: PaginationParams & { active_only?: boolean }): Promise<Agent[]> {
    const response = await apiClient.get<Agent[]>('/manager/agents', { params });
    return response.data;
  },

  async getAgent(agentId: number): Promise<Agent> {
    const response = await apiClient.get<Agent>(`/manager/agents/${agentId}`);
    return response.data;
  },

  async createAgent(data: AgentCreate): Promise<Agent> {
    const response = await apiClient.post<Agent>('/manager/agents', data);
    return response.data;
  },

  async updateAgent(agentId: number, data: AgentUpdate): Promise<Agent> {
    const response = await apiClient.put<Agent>(`/manager/agents/${agentId}`, data);
    return response.data;
  },

  async deleteAgent(agentId: number): Promise<void> {
    await apiClient.delete(`/manager/agents/${agentId}`);
  },

  // Ticket Oversight
  async getAllTickets(params?: PaginationParams & { status_filter?: string }): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/manager/tickets', { params });
    return response.data;
  },

  async getEscalatedTickets(params?: PaginationParams): Promise<Ticket[]> {
    const response = await apiClient.get<Ticket[]>('/manager/tickets/escalated', { params });
    return response.data;
  },

  async assignTicketToAgent(ticketId: number, agentId: number): Promise<TicketAssignmentResponse> {
    const response = await apiClient.post<TicketAssignmentResponse>(
      `/manager/tickets/${ticketId}/assign/${agentId}`
    );
    return response.data;
  },

  async getTicketDetails(ticketId: number): Promise<TicketDetailResponse> {
    const response = await apiClient.get<TicketDetailResponse>(`/manager/tickets/${ticketId}`);
    return response.data;
  },

  async getCustomerTickets(
    customerId: number,
    params?: PaginationParams & { status_filter?: string }
  ): Promise<CustomerTicketsResponse> {
    const response = await apiClient.get<CustomerTicketsResponse>(
      `/manager/customers/${customerId}/tickets`,
      { params }
    );
    return response.data;
  },

  async reviewAIResponses(params?: { ticket_id?: number } & PaginationParams): Promise<AIResponse[]> {
    const response = await apiClient.get<AIResponse[]>('/manager/ai-responses', { params });
    return response.data;
  },

  // Performance & Metrics
  async getPerformanceMetrics(params?: { start_date?: string; end_date?: string }): Promise<PerformanceMetrics> {
    const response = await apiClient.get<PerformanceMetrics>('/manager/metrics', { params });
    return response.data;
  },

  async getAgentPerformance(
    agentId: number,
    params?: { start_date?: string; end_date?: string }
  ): Promise<AgentPerformance> {
    const response = await apiClient.get<AgentPerformance>(`/manager/metrics/agent/${agentId}`, { params });
    return response.data;
  },

  // Tool Configuration
  async configureTool(data: ToolConfiguration): Promise<ToolResponse> {
    const response = await apiClient.post<ToolResponse>('/manager/tools/configure', data);
    return response.data;
  },

  async enableTool(toolName: string): Promise<ToolResponse> {
    const data: ToolToggle = { tool_name: toolName };
    const response = await apiClient.post<ToolResponse>('/manager/tools/enable', data);
    return response.data;
  },

  async disableTool(toolName: string): Promise<ToolResponse> {
    const data: ToolToggle = { tool_name: toolName };
    const response = await apiClient.post<ToolResponse>('/manager/tools/disable', data);
    return response.data;
  },
};
