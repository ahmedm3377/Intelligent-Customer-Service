import apiClient from './api';
import type { MultimodalInput, AIOutput, AIResponse, AIFeedback, AIRating, PaginationParams } from '../types';

export const aiService = {
  // AI Chat
  async sendMessage(data: MultimodalInput): Promise<AIOutput> {
    const response = await apiClient.post<AIOutput>('/ai/chat', data);
    return response.data;
  },

  // AI Feedback (Agent Operations)
  async provideAIFeedback(aiResponseId: number, feedback: AIFeedback): Promise<any> {
    const response = await apiClient.post(`/agent/ai-responses/${aiResponseId}/feedback`, feedback);
    return response.data;
  },

  async correctAIResponse(aiResponseId: number, feedback: AIFeedback): Promise<any> {
    const response = await apiClient.post(`/agent/ai-responses/${aiResponseId}/correct`, feedback);
    return response.data;
  },

  async rateAIResponse(aiResponseId: number, rating: AIRating): Promise<any> {
    const response = await apiClient.post(`/agent/ai-responses/${aiResponseId}/rate`, rating);
    return response.data;
  },

  // Manager AI Response Review
  async reviewAIResponses(params?: PaginationParams & { ticket_id?: number }): Promise<AIResponse[]> {
    const response = await apiClient.get<AIResponse[]>('/manager/ai-responses', { params });
    return response.data;
  }
};
