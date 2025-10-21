import apiClient from './api';
import type { CustomerHistory } from '../types';

export const customerService = {
  // Get customer history (Agent operation)
  async getCustomerHistory(customerId: number): Promise<CustomerHistory> {
    const response = await apiClient.get<CustomerHistory>(`/agent/customers/${customerId}/history`);
    return response.data;
  },

  // Search knowledge base (Agent operation)
  async searchKnowledgeBase(query: string): Promise<any> {
    const response = await apiClient.get('/agent/knowledge-base/search', { params: { query } });
    return response.data;
  }
};
