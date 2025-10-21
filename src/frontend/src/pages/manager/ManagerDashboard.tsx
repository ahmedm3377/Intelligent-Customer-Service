import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { PerformanceMetrics, Ticket } from '../../types';

export const ManagerDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const [escalatedTickets, setEscalatedTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      
      console.log('🔄 Loading dashboard data...');
      
      // Load metrics and escalated tickets in parallel
      const [metricsData, escalatedData] = await Promise.all([
        managerService.getPerformanceMetrics(),
        managerService.getEscalatedTickets({ skip: 0, limit: 5 })
      ]);

      console.log('✅ Metrics data received:', metricsData);
      console.log('   - Type:', typeof metricsData);
      console.log('   - Keys:', metricsData ? Object.keys(metricsData) : 'null');
      console.log('   - Total tickets:', metricsData?.ticket_metrics?.total_volume);
      console.log('   - Agent workload:', metricsData?.agent_metrics?.agent_workload?.length, 'agents');
      console.log('   - Status distribution:', metricsData?.ticket_metrics?.status_distribution);
      console.log('✅ Escalated tickets received:', escalatedData);
      console.log('   - Count:', escalatedData?.length);

      // Ensure metrics has all required fields with defaults
      const safeMetrics: PerformanceMetrics = {
        period: metricsData.period || { start_date: '', end_date: '' },
        ticket_metrics: {
          total_volume: metricsData.ticket_metrics?.total_volume || 0,
          status_distribution: metricsData.ticket_metrics?.status_distribution || {},
          average_resolution_time_hours: metricsData.ticket_metrics?.average_resolution_time_hours || null,
        },
        agent_metrics: {
          agent_workload: metricsData.agent_metrics?.agent_workload || [],
        },
        ai_metrics: {
          total_ai_responses: metricsData.ai_metrics?.total_ai_responses || 0,
          average_confidence_score: metricsData.ai_metrics?.average_confidence_score || null,
        },
      };

      console.log('📊 Safe metrics object created:', safeMetrics);

      setMetrics(safeMetrics);
      setEscalatedTickets(escalatedData);
      setError(null);
    } catch (err: any) {
      console.error('❌ Error loading dashboard:', err);
      console.error('   - Error message:', err.message);
      console.error('   - Error response:', err.response?.data);
      console.error('   - Error status:', err.response?.status);
      setError(`Failed to load dashboard data: ${err.response?.data?.detail || err.message || 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !metrics) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {error || 'Failed to load dashboard'}
          </h2>
          <button onClick={loadDashboardData} className="btn-primary mt-4">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Manager Dashboard</h1>
          <p className="text-gray-600 mt-1">System Overview & Performance Metrics</p>
        </div>
        <div className="flex gap-3">
          <Link to="/manager/agents" className="btn-primary">
            👥 Manage Agents
          </Link>
          <Link to="/manager/tickets" className="btn-secondary">
            🎫 View Tickets
          </Link>
        </div>
      </div>

      {/* Empty State Warning */}
      {metrics.ticket_metrics.total_volume === 0 && (
        <div className="card bg-yellow-50 border-yellow-200 mb-6">
          <div className="flex items-start gap-4">
            <div className="text-4xl">💡</div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-800 mb-2">No Data Available Yet</h3>
              <p className="text-gray-700 mb-2">
                The dashboard is showing zeros because there's no data in the system yet.
              </p>
              <p className="text-sm text-gray-600 mb-3">
                <strong>To see meaningful metrics:</strong>
              </p>
              <ul className="text-sm text-gray-600 list-disc list-inside space-y-1 mb-3">
                <li>Create agents in <Link to="/manager/agents" className="text-primary-600 underline font-medium">Agent Management</Link></li>
                <li>Have customers create support tickets</li>
                <li>Assign tickets to agents</li>
                <li>Or seed the database with test data (check console logs for API response)</li>
              </ul>
              <details className="text-sm text-gray-600">
                <summary className="cursor-pointer font-semibold text-primary-600 hover:text-primary-700">
                  🔍 How to check what the API is returning
                </summary>
                <div className="mt-2 bg-white p-3 rounded border">
                  <p className="mb-2">1. Press <kbd className="bg-gray-200 px-2 py-1 rounded">F12</kbd> to open Developer Tools</p>
                  <p className="mb-2">2. Go to the <strong>Console</strong> tab</p>
                  <p>3. Look for: <code className="bg-gray-100 px-2 py-1 rounded text-xs">Metrics data received: &#123;...&#125;</code></p>
                </div>
              </details>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Tickets */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                Total Tickets
              </p>
              <p className="text-4xl font-bold text-primary-600 mt-2">
                {metrics.ticket_metrics.total_volume}
              </p>
            </div>
            <div className="text-5xl">📊</div>
          </div>
        </div>

        {/* Active Agents */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                Active Agents
              </p>
              <p className="text-4xl font-bold text-green-600 mt-2">
                {metrics.agent_metrics.agent_workload.filter(a => a.ticket_count > 0).length}
                <span className="text-lg text-gray-500">/{metrics.agent_metrics.agent_workload.length}</span>
              </p>
            </div>
            <div className="text-5xl">👥</div>
          </div>
        </div>

        {/* Avg Resolution Time */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                Avg Resolution
              </p>
              <p className="text-4xl font-bold text-blue-600 mt-2">
                {(metrics.ticket_metrics.average_resolution_time_hours || 0).toFixed(1)}
                <span className="text-lg text-gray-500">h</span>
              </p>
            </div>
            <div className="text-5xl">⏱️</div>
          </div>
        </div>

        {/* Customer Satisfaction */}
        <div className="card hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                Satisfaction
              </p>
              <p className="text-4xl font-bold text-yellow-600 mt-2">
                N/A
                <span className="text-lg text-gray-500"></span>
              </p>
            </div>
            <div className="text-5xl">⭐</div>
          </div>
        </div>
      </div>

      {/* Tickets by Status & AI Accuracy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Tickets by Status */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Tickets by Status</h2>
          <div className="space-y-3">
            {metrics.ticket_metrics.status_distribution && Object.entries(metrics.ticket_metrics.status_distribution).length > 0 ? (
              Object.entries(metrics.ticket_metrics.status_distribution).map(([status, count]) => {
                const percentage = metrics.ticket_metrics.total_volume > 0 ? (count / metrics.ticket_metrics.total_volume) * 100 : 0;
                const colorMap: Record<string, string> = {
                  'Open': 'bg-blue-500',
                  'In Progress': 'bg-yellow-500',
                  'Resolved': 'bg-green-500',
                  'Escalated': 'bg-red-500',
                  'Closed': 'bg-gray-500',
                  'AI Referred': 'bg-purple-500',
                };
                const color = colorMap[status] || 'bg-gray-500';

                return (
                  <div key={status}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-medium text-gray-700">{status}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {count} ({percentage.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`${color} h-2 rounded-full transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-gray-500 text-center py-4">No ticket data available</p>
            )}
          </div>
        </div>

        {/* AI Performance */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">AI Performance</h2>
          <div className="space-y-6">
            {/* AI Accuracy */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">AI Response Accuracy</span>
                <span className="text-2xl font-bold text-primary-600">
                  {((metrics.ai_metrics.average_confidence_score || 0) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-gradient-to-r from-primary-500 to-primary-600 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                  style={{ width: `${(metrics.ai_metrics.average_confidence_score || 0) * 100}%` }}
                >
                  <span className="text-xs text-white font-semibold">
                    {((metrics.ai_metrics.average_confidence_score || 0) * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              <div className="text-center">
                <p className="text-3xl font-bold text-gray-800">{metrics.agent_metrics.agent_workload.length}</p>
                <p className="text-sm text-gray-600 mt-1">Total Agents</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">
                  {metrics.agent_metrics.agent_workload.filter(a => a.ticket_count > 0).length}
                </p>
                <p className="text-sm text-gray-600 mt-1">Active Now</p>
              </div>
            </div>

            {/* Action Button */}
            <Link
              to="/manager/ai-responses"
              className="block w-full text-center btn-secondary"
            >
              Review AI Responses
            </Link>
          </div>
        </div>
      </div>

      {/* Escalated Tickets */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Escalated Tickets</h2>
            <p className="text-sm text-gray-600 mt-1">Tickets requiring immediate attention</p>
          </div>
          <Link
            to="/manager/tickets?filter=escalated"
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            View All →
          </Link>
        </div>

        {escalatedTickets.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">✅</div>
            <p className="text-gray-600">No escalated tickets at the moment</p>
          </div>
        ) : (
          <div className="space-y-3">
            {escalatedTickets.map((ticket) => (
              <div
                key={ticket.ticketID}
                className="border border-red-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-red-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="badge badge-danger">Escalated</span>
                      <span className="text-sm text-gray-600">Ticket #{ticket.ticketID}</span>
                    </div>
                    <p className="text-gray-800 font-medium mb-1">
                      {ticket.title || ticket.issueDescription?.substring(0, 100)}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Customer #{ticket.customerID}</span>
                      {ticket.supportAgentID && (
                        <span>Agent #{ticket.supportAgentID}</span>
                      )}
                      <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Link
                    to={`/manager/tickets/${ticket.ticketID}`}
                    className="btn-secondary text-sm"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Link to="/manager/agents" className="card hover:shadow-lg transition-shadow">
          <div className="text-center py-6">
            <div className="text-5xl mb-3">👥</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Manage Agents</h3>
            <p className="text-sm text-gray-600">
              Create, update, and manage support agents
            </p>
          </div>
        </Link>

        <Link to="/manager/metrics" className="card hover:shadow-lg transition-shadow">
          <div className="text-center py-6">
            <div className="text-5xl mb-3">📈</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Performance Reports</h3>
            <p className="text-sm text-gray-600">
              View detailed metrics and analytics
            </p>
          </div>
        </Link>

        <Link to="/manager/tools" className="card hover:shadow-lg transition-shadow">
          <div className="text-center py-6">
            <div className="text-5xl mb-3">⚙️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">System Configuration</h3>
            <p className="text-sm text-gray-600">
              Configure AI tools and settings
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
};
