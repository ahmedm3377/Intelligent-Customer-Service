import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { managerService } from '../../services/managerService';

interface Tool {
  name: string;
  description: string;
  enabled: boolean;
  icon: string;
  category: 'knowledge' | 'action' | 'analysis';
}

export const ToolConfiguration: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Mock tools data - In real implementation, this would come from the backend
  const [tools, setTools] = useState<Tool[]>([
    {
      name: 'knowledge_base',
      description: 'Access to company knowledge base and documentation',
      enabled: true,
      icon: '📚',
      category: 'knowledge',
    },
    {
      name: 'ticket_search',
      description: 'Search through historical ticket data',
      enabled: true,
      icon: '🔍',
      category: 'knowledge',
    },
    {
      name: 'customer_info',
      description: 'Retrieve customer profile and history',
      enabled: true,
      icon: '👤',
      category: 'knowledge',
    },
    {
      name: 'create_ticket',
      description: 'Create new support tickets automatically',
      enabled: false,
      icon: '🎫',
      category: 'action',
    },
    {
      name: 'escalate_ticket',
      description: 'Escalate tickets to human agents',
      enabled: true,
      icon: '🚨',
      category: 'action',
    },
    {
      name: 'send_email',
      description: 'Send automated email responses',
      enabled: false,
      icon: '📧',
      category: 'action',
    },
    {
      name: 'sentiment_analysis',
      description: 'Analyze customer sentiment in messages',
      enabled: true,
      icon: '😊',
      category: 'analysis',
    },
    {
      name: 'intent_classification',
      description: 'Classify customer query intent',
      enabled: true,
      icon: '🎯',
      category: 'analysis',
    },
    {
      name: 'priority_scoring',
      description: 'Automatically score ticket priority',
      enabled: true,
      icon: '⭐',
      category: 'analysis',
    },
  ]);

  const handleToggleTool = async (toolName: string, currentState: boolean) => {
    try {
      setIsLoading(true);
      setError(null);
      setSuccess(null);

      if (currentState) {
        // Tool is currently enabled, so disable it
        await managerService.disableTool(toolName);
        setSuccess(`${toolName} has been disabled`);
      } else {
        // Tool is currently disabled, so enable it
        await managerService.enableTool(toolName);
        setSuccess(`${toolName} has been enabled`);
      }

      // Update local state
      setTools(
        tools.map((tool) =>
          tool.name === toolName ? { ...tool, enabled: !currentState } : tool
        )
      );

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update tool configuration');
      console.error('Error toggling tool:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'knowledge':
        return 'bg-blue-50 border-blue-200';
      case 'action':
        return 'bg-green-50 border-green-200';
      case 'analysis':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'knowledge':
        return 'bg-blue-100 text-blue-800';
      case 'action':
        return 'bg-green-100 text-green-800';
      case 'analysis':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const groupedTools = {
    knowledge: tools.filter((t) => t.category === 'knowledge'),
    action: tools.filter((t) => t.category === 'action'),
    analysis: tools.filter((t) => t.category === 'analysis'),
  };

  const enabledCount = tools.filter((t) => t.enabled).length;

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
        <h1 className="text-3xl font-bold text-gray-800">AI Tool Configuration</h1>
        <p className="text-gray-600 mt-1">
          Manage AI tools and capabilities for automated customer support
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
          <button onClick={() => setError(null)} className="float-right font-bold">
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
          ✓ {success}
        </div>
      )}

      {/* Summary Card */}
      <div className="card mb-8 bg-gradient-to-r from-primary-50 to-primary-100 border-primary-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Tool Status Overview</h2>
            <p className="text-gray-600">
              <span className="font-bold text-primary-600 text-2xl">{enabledCount}</span> of{' '}
              <span className="font-bold">{tools.length}</span> tools enabled
            </p>
          </div>
          <div className="text-6xl">🛠️</div>
        </div>
        <div className="mt-4 pt-4 border-t border-primary-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {groupedTools.knowledge.filter((t) => t.enabled).length}
              </div>
              <div className="text-sm text-gray-600">Knowledge Tools</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {groupedTools.action.filter((t) => t.enabled).length}
              </div>
              <div className="text-sm text-gray-600">Action Tools</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {groupedTools.analysis.filter((t) => t.enabled).length}
              </div>
              <div className="text-sm text-gray-600">Analysis Tools</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tools by Category */}
      {Object.entries(groupedTools).map(([category, categoryTools]) => (
        <div key={category} className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-2xl font-bold text-gray-800 capitalize">{category} Tools</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getCategoryBadge(category)}`}>
              {categoryTools.length} tools
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoryTools.map((tool) => (
              <div
                key={tool.name}
                className={`card ${getCategoryColor(category)} hover:shadow-lg transition-shadow`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="text-4xl">{tool.icon}</div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tool.enabled}
                      onChange={() => handleToggleTool(tool.name, tool.enabled)}
                      disabled={isLoading}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                  </label>
                </div>

                <h3 className="text-lg font-bold text-gray-800 mb-2 capitalize">
                  {tool.name.replace(/_/g, ' ')}
                </h3>
                <p className="text-sm text-gray-600 mb-3">{tool.description}</p>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded ${
                      tool.enabled
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tool.enabled ? '✓ Enabled' : '○ Disabled'}
                  </span>
                  <span className={`text-xs px-2 py-1 rounded ${getCategoryBadge(category)}`}>
                    {category}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Info Section */}
      <div className="card bg-blue-50 border-blue-200 mt-8">
        <h3 className="text-lg font-bold text-gray-800 mb-3">💡 About AI Tools</h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p>
            <strong>Knowledge Tools:</strong> Enable AI to access information sources like
            knowledge bases, past tickets, and customer data.
          </p>
          <p>
            <strong>Action Tools:</strong> Allow AI to perform actions like creating tickets,
            escalating issues, or sending emails.
          </p>
          <p>
            <strong>Analysis Tools:</strong> Help AI understand context through sentiment
            analysis, intent classification, and priority scoring.
          </p>
        </div>
        <div className="mt-4 pt-4 border-t border-blue-200">
          <p className="text-xs text-gray-600">
            ⚠️ Note: Enabling or disabling tools may take a few moments to propagate through the
            system. Changes are applied immediately but AI may need to reinitialize.
          </p>
        </div>
      </div>
    </div>
  );
};
