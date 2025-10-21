// User and Authentication Types
export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'customer' | 'agent' | 'manager';
}

export interface CustomerUser extends User {
  customerID: number;
  role: 'customer';
}

export interface AgentUser extends User {
  supportagentid: number;
  role: 'agent' | 'manager';
  specialization?: string;
  isactive: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (credentials: LoginCredentials, role: 'customer' | 'agent' | 'manager') => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Ticket Types
export interface Ticket {
  ticketID: number;
  customerID: number;
  supportAgentID?: number;
  assignedAgentID?: number; // Alias for supportAgentID
  issueDescription: string;
  title?: string; // Some endpoints may include title
  description: string; // Alias for issueDescription
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed' | 'Escalated' | 'AI Referred' | 'Pending Human Review' | 'Complex Issue';
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
  aiResponse?: string;
  aiConfidenceScore?: number;
  internalNotes?: string;
}

export interface TicketCreate {
  issueDescription?: string;
  title?: string;
  description?: string;
}

export interface TicketStatusUpdate {
  status: string;
  resolution_notes?: string;
}

// AI Types
export interface MultimodalInput {
  message_text: string;
  text?: string; // Alias for message_text
  conversation_id?: number | null;
  attachment_id?: number | null;
  attachment?: string; // Legacy field
}

export interface AIOutput {
  response_text: string;
  response?: string; // Alias for response_text
  action_taken: ActionType;
  actionTaken?: string; // Alias for action_taken
  is_complete: boolean;
  ticketID?: number;
  ticket_id?: number; // Alias for ticketID
}

export type ActionType = 
  | 'RESPOND'              // General conversation response
  | 'TICKET_CREATED'       // Support ticket was created
  | 'REFERRAL_SUCCESS'     // Connected to human agent
  | 'ERROR';               // Error occurred

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  action?: ActionType;
  ticketID?: number;
}

export interface AIResponse {
  aiResponseID: number;
  ticketID: number;
  generatedText: string;
  confidenceScore: number;
  timestamp: string;
}

export interface AIFeedback {
  feedback_type: 'correct' | 'incorrect' | 'needs_improvement';
  feedback_notes: string;
  corrected_response?: string;
}

export interface AIRating {
  rating: number; // 1-5
  notes?: string;
}

// Agent Types
export interface Agent {
  supportagentid: number;
  firstname: string;
  lastname: string;
  email: string;
  specialization?: string;
  isactive: boolean;
}

export interface AgentCreate {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  specialization?: string;
  isactive: boolean;
}

export interface AgentUpdate {
  firstname?: string;
  lastname?: string;
  email?: string;
  password?: string;
  specialization?: string;
  isactive?: boolean;
}

// Manager Registration (uses agent endpoint with manager specialization)
export interface ManagerRegister {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  specialization: 'manager' | 'admin';
  isactive: boolean;
}

// Ticket Management Types
export interface TicketEscalation {
  escalation_reason: string;
}

export interface InternalNote {
  note: string;
}

export interface CustomerCommunication {
  message: string;
}

export interface AIAssistanceRequest {
  query: string;
}

// Customer History Types
export interface CustomerHistory {
  customer: {
    id: number;
    name: string;
    email: string;
    role: string;
  };
  ticket_history: TicketHistoryItem[];
  total_tickets: number;
  resolved_tickets: number;
}

export interface TicketHistoryItem {
  ticket_id: number;
  issue: string;
  status: string;
  created_at: string;
  resolved_at?: string;
}

// Performance Metrics Types (matching actual backend response)
export interface PerformanceMetrics {
  period: {
    start_date: string;
    end_date: string;
  };
  ticket_metrics: {
    total_volume: number;
    status_distribution: Record<string, number>;
    average_resolution_time_hours: number | null;
  };
  agent_metrics: {
    agent_workload: Array<{
      agent_id: number;
      name: string;
      ticket_count: number;
    }>;
  };
  ai_metrics: {
    total_ai_responses: number;
    average_confidence_score: number | null;
  };
}

export interface AgentWorkload {
  agent_id: number;
  name: string;
  ticket_count: number;
}

export interface AgentPerformance {
  agent: {
    supportagentid: number;
    firstname: string;
    lastname: string;
    email: string;
    specialization: string;
  };
  period: {
    start: string;
    end: string;
  };
  tickets_handled: number;
  tickets_resolved: number;
  average_resolution_time_hours: number;
  customer_satisfaction: number;
  response_time_minutes: number;
}

// Tool Configuration Types
export interface ToolConfiguration {
  tool_name: string;
  config: Record<string, any>;
}

export interface ToolToggle {
  tool_name: string;
}

export interface ToolResponse {
  success: boolean;
  tool_name: string;
  enabled?: boolean;
  message?: string;
}

// Ticket Assignment Types
export interface TicketAssignmentResponse {
  ticketID: number;
  supportAgentID: number;
  status: string;
  message: string;
}

// Detailed Ticket Response Types
export interface Attachment {
  attachmentID: number;
  fileType: string;
  filePath: string;
  transcriptionText?: string;
}

export interface AIResponseDetail {
  responseID: number;
  generatedText: string;
  confidenceScore: number;
  timestamp: string;
}

export interface CustomerDetail {
  customerID: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface AgentDetail {
  supportagentid: number;
  firstname: string;
  lastname: string;
  email: string;
  specialization?: string;
}

export interface TicketDetailResponse {
  ticket: {
    ticketID: number;
    customerID: number;
    supportAgentID?: number;
    issueDescription: string;
    status: string;
    createdAt: string;
    resolvedAt?: string;
  };
  customer?: CustomerDetail;
  agent?: AgentDetail;
  aiResponses: AIResponseDetail[];
  attachments: Attachment[];
}

export interface CustomerTicketsResponse {
  customer: {
    customerID: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  tickets: Array<{
    ticketID: number;
    customerID: number;
    supportAgentID?: number;
    issueDescription: string;
    status: string;
    createdAt: string;
    resolvedAt?: string;
  }>;
  total: number;
}

// API Response Types
export interface ApiError {
  detail: string;
}

export interface PaginationParams {
  skip?: number;
  limit?: number;
}
