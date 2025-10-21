import apiClient from './api';
import type { LoginCredentials, RegisterData, AuthToken, User, AgentCreate } from '../types';

export const authService = {
  // Customer Authentication
  async loginCustomer(credentials: LoginCredentials): Promise<{ token: AuthToken; user: User }> {
    const response = await apiClient.post<AuthToken>('/auth/login', credentials);
    const token = response.data;
    
    // Decode JWT to get user info (basic decode - in production use a proper JWT library)
    const payload = JSON.parse(atob(token.access_token.split('.')[1]));
    const user: User = {
      id: parseInt(payload.sub),
      email: credentials.email,
      role: 'customer'
    };
    
    return { token, user };
  },

  // Agent Authentication
  async loginAgent(credentials: LoginCredentials): Promise<{ token: AuthToken; user: User }> {
    const response = await apiClient.post<AuthToken>('/auth/agent-login', credentials);
    const token = response.data;
    
    const payload = JSON.parse(atob(token.access_token.split('.')[1]));
    const user: User = {
      id: parseInt(payload.sub),
      email: credentials.email,
      role: 'agent'
    };
    
    return { token, user };
  },

  // Manager Authentication
  async loginManager(credentials: LoginCredentials): Promise<{ token: AuthToken; user: User }> {
    const response = await apiClient.post<AuthToken>('/auth/manager-login', credentials);
    const token = response.data;
    
    const payload = JSON.parse(atob(token.access_token.split('.')[1]));
    const user: User = {
      id: parseInt(payload.sub),
      email: credentials.email,
      role: 'manager'
    };
    
    return { token, user };
  },

  // Customer Registration
  async register(data: RegisterData): Promise<{ token: AuthToken; user: User }> {
    await apiClient.post('/auth/register', data);
    // After successful registration, login
    return this.loginCustomer({ email: data.email, password: data.password });
  },

  // Manager/Agent Registration (uses agent-register endpoint with specialization)
  async registerManager(data: AgentCreate): Promise<void> {
    // Ensure specialization includes "manager" for manager privileges
    const managerData = {
      ...data,
      specialization: data.specialization || 'manager',
      isactive: true
    };
    await apiClient.post('/auth/agent-register', managerData);
  },

  // Logout
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user from localStorage
  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },

  // Get token from localStorage
  getToken(): string | null {
    return localStorage.getItem('token');
  },

  // Save auth data to localStorage
  saveAuthData(token: AuthToken, user: User): void {
    localStorage.setItem('token', token.access_token);
    localStorage.setItem('user', JSON.stringify(user));
  }
};
