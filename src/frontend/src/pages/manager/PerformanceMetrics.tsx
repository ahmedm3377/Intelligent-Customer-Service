import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { PerformanceMetrics as PerformanceMetricsType } from '../../types';

export const PerformanceMetrics: React.FC = () => {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState<PerformanceMetricsType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });

  useEffect(() => {
    loadMetrics();
  }, []);

  const loadMetrics = async () => {
    try {
      setIsLoading(true);
      const performanceData = await managerService.getPerformanceMetrics();
      console.log('📊 Performance Metrics loaded:', performanceData);
      setMetrics(performanceData);
      setError(null);
    } catch (err: any) {
      setError('Failed to load performance metrics');
      console.error('Error loading metrics:', err);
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
        <button
          onClick={() => navigate('/manager/dashboard')}
          className="text-primary-600 hover:text-primary-700 font-medium mb-4"
        >
          ← Back to Dashboard
        </button>
        <div className="card">
          <div className="text-center py-12">
            <div className="text-red-500 text-5xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Error Loading Metrics</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button onClick={loadMetrics} className="btn-primary">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate('/manager/dashboard')}
          className="text-primary-600 hover:text-primary-700 font-medium mb-2"
        >
          ← Back to Dashboard
        </button>
        <h1 className="text-3xl font-bold text-gray-800">Performance Metrics</h1>
        <p className="text-gray-600 mt-1">Detailed analytics and performance insights</p>
      </div>

      {/* Date Range Filter */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              className="input-field"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              className="input-field"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
          <div className="flex items-end">
            <button className="btn-primary w-full">Apply Filter</button>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="text-blue-600 text-3xl mb-2">📊</div>
          <div className="text-2xl font-bold text-gray-800">
            {metrics.ticket_metrics.total_volume}
          </div>
          <div className="text-sm text-gray-600">Total Tickets</div>
        </div>

        <div className="card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <div className="text-green-600 text-3xl mb-2">👥</div>
          <div className="text-2xl font-bold text-gray-800">
            {metrics.agent_metrics.agent_workload.filter(a => a.ticket_count > 0).length}
          </div>
          <div className="text-sm text-gray-600">Active Agents</div>
        </div>

        <div className="card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <div className="text-purple-600 text-3xl mb-2">⏱️</div>
          <div className="text-2xl font-bold text-gray-800">
            {(metrics.ticket_metrics.average_resolution_time_hours || 0).toFixed(1)}h
          </div>
          <div className="text-sm text-gray-600">Avg Resolution Time</div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="text-yellow-600 text-3xl mb-2">⭐</div>
          <div className="text-2xl font-bold text-gray-800">
            N/A
          </div>
          <div className="text-sm text-gray-600">Customer Satisfaction</div>
        </div>
      </div>

      {/* Tickets by Status */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Tickets by Status</h2>
        <div className="space-y-4">
          {Object.entries(metrics.ticket_metrics.status_distribution || {}).map(([status, count]) => {
            const percentage = metrics.ticket_metrics.total_volume > 0 
              ? ((count as number) / metrics.ticket_metrics.total_volume) * 100 
              : 0;
            const statusColors: Record<string, string> = {
              Open: 'bg-yellow-500',
              'In Progress': 'bg-blue-500',
              Resolved: 'bg-green-500',
              Closed: 'bg-gray-500',
              Escalated: 'bg-red-500',
              'AI Referred': 'bg-purple-500',
            };

            return (
              <div key={status}>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700">{status}</span>
                  <span className="text-sm text-gray-600">
                    {count} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${statusColors[status] || 'bg-gray-500'}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">AI Performance</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Response Confidence</span>
              <span className="text-2xl font-bold text-primary-600">
                {((metrics.ai_metrics.average_confidence_score || 0) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-primary-500 to-primary-600 h-4 rounded-full"
                style={{ width: `${(metrics.ai_metrics.average_confidence_score || 0) * 100}%` }}
              />
            </div>
            <div className="pt-4 border-t">
              <p className="text-sm text-gray-600">
                AI is performing {(metrics.ai_metrics.average_confidence_score || 0) >= 0.8 ? 'excellently' : 'well'} in
                handling customer queries automatically.
              </p>
              <p className="text-sm text-gray-600 mt-2">
                Total AI Responses: <strong>{metrics.ai_metrics.total_ai_responses}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Stats</h2>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-700">Open Tickets</span>
              <span className="font-semibold text-yellow-600">
                {metrics.ticket_metrics.status_distribution?.['Open'] || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">Resolved Tickets</span>
              <span className="font-semibold text-green-600">
                {metrics.ticket_metrics.status_distribution?.['Resolved'] || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">Escalated Tickets</span>
              <span className="font-semibold text-red-600">
                {metrics.ticket_metrics.status_distribution?.['Escalated'] || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">Resolution Rate</span>
              <span className="font-semibold text-primary-600">
                {metrics.ticket_metrics.total_volume > 0 ? (
                  ((metrics.ticket_metrics.status_distribution?.['Resolved'] || 0) / 
                    metrics.ticket_metrics.total_volume) * 100
                ).toFixed(1) : '0.0'}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Agent Performance Table */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Agent Statistics</h2>
          <button 
            onClick={() => navigate('/manager/agents')}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            View All Agents →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Agent Count</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Total Agents</span>
                <span className="font-bold text-gray-900">
                  {metrics.agent_metrics.agent_workload.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Active Agents</span>
                <span className="font-bold text-green-600">
                  {metrics.agent_metrics.agent_workload.filter(a => a.ticket_count > 0).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Inactive Agents</span>
                <span className="font-bold text-gray-500">
                  {metrics.agent_metrics.agent_workload.filter(a => a.ticket_count === 0).length}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary-50 to-primary-100 p-6 rounded-lg border border-primary-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Avg per Agent</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Tickets per Agent</span>
                <span className="font-bold text-primary-600">
                  {metrics.agent_metrics.agent_workload.length > 0 
                    ? (metrics.ticket_metrics.total_volume / metrics.agent_metrics.agent_workload.length).toFixed(1)
                    : '0.0'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Resolution Time</span>
                <span className="font-bold text-primary-600">
                  {(metrics.ticket_metrics.average_resolution_time_hours || 0).toFixed(1)}h
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Agent Workload Table */}
        {metrics.agent_metrics.agent_workload.length > 0 && (
          <div className="mt-6 overflow-x-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Agent Workload</h3>
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Agent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tickets Assigned
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {metrics.agent_metrics.agent_workload
                  .sort((a, b) => b.ticket_count - a.ticket_count)
                  .map((agent) => (
                    <tr key={agent.agent_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {agent.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <span className={`font-semibold ${
                          agent.ticket_count > 5 ? 'text-red-600' : 
                          agent.ticket_count > 2 ? 'text-yellow-600' : 
                          'text-green-600'
                        }`}>
                          {agent.ticket_count}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {agent.ticket_count > 0 ? (
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                            Active
                          </span>
                        ) : (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">
                            Available
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Export Section */}
      <div className="card mt-8 bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">Export Detailed Report</h3>
            <p className="text-sm text-gray-600">
              Download comprehensive performance reports in various formats
            </p>
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary">Export as PDF</button>
            <button className="btn-primary">Export as Excel</button>
          </div>
        </div>
      </div>
    </div>
  );
};
