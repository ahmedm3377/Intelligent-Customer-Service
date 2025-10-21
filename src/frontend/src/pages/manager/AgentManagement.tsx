import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { managerService } from '../../services/managerService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Agent, AgentCreate } from '../../types';

export const AgentManagement: React.FC = () => {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    try {
      setIsLoading(true);
      const data = await managerService.getAllAgents({ skip: 0, limit: 100 });
      setAgents(data);
      setError(null);
    } catch (err: any) {
      setError('Failed to load agents');
      console.error('Error loading agents:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAgent = async (agentId: number) => {
    if (!confirm('Are you sure you want to delete this agent?')) return;

    try {
      await managerService.deleteAgent(agentId);
      await loadAgents();
    } catch (err) {
      alert('Failed to delete agent');
      console.error('Error deleting agent:', err);
    }
  };

  const filteredAgents = agents.filter((agent) => {
    // Filter by active status
    if (activeFilter === 'active' && !agent.isactive) return false;
    if (activeFilter === 'inactive' && agent.isactive) return false;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      return (
        agent.firstname.toLowerCase().includes(query) ||
        agent.lastname.toLowerCase().includes(query) ||
        agent.email.toLowerCase().includes(query) ||
        agent.specialization?.toLowerCase().includes(query)
      );
    }

    return true;
  });

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <button
            onClick={() => navigate('/manager/dashboard')}
            className="text-primary-600 hover:text-primary-700 font-medium mb-2"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Agent Management</h1>
          <p className="text-gray-600 mt-1">Manage support agents and their roles</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary"
        >
          + Create New Agent
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="card mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div>
            <input
              type="text"
              placeholder="Search by name, email, or specialization..."
              className="input-field"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            {(['all', 'active', 'inactive'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
                  activeFilter === filter
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {filter} ({agents.filter(a => 
                  filter === 'all' ? true : 
                  filter === 'active' ? a.isactive : 
                  !a.isactive
                ).length})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Agents Table */}
      <div className="card overflow-x-auto">
        {filteredAgents.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">👥</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              {searchQuery ? 'No agents found' : 'No agents yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery
                ? 'Try adjusting your search query'
                : 'Create your first agent to get started'}
            </p>
            {!searchQuery && (
              <button onClick={() => setShowCreateForm(true)} className="btn-primary">
                Create First Agent
              </button>
            )}
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Specialization
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAgents.map((agent) => (
                <tr key={agent.supportagentid} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    #{agent.supportagentid}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {agent.firstname} {agent.lastname}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {agent.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {agent.specialization || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`badge ${
                        agent.isactive ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {agent.isactive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => navigate(`/manager/metrics/agent/${agent.supportagentid}`)}
                      className="text-primary-600 hover:text-primary-900 mr-4"
                    >
                      View Stats
                    </button>
                    <button
                      onClick={() => setEditingAgent(agent)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteAgent(agent.supportagentid)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit Agent Modal */}
      {(showCreateForm || editingAgent) && (
        <AgentFormModal
          agent={editingAgent}
          onClose={() => {
            setShowCreateForm(false);
            setEditingAgent(null);
          }}
          onSuccess={() => {
            setShowCreateForm(false);
            setEditingAgent(null);
            loadAgents();
          }}
        />
      )}
    </div>
  );
};

// Agent Form Modal Component
interface AgentFormModalProps {
  agent: Agent | null;
  onClose: () => void;
  onSuccess: () => void;
}

const AgentFormModal: React.FC<AgentFormModalProps> = ({ agent, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    firstname: agent?.firstname || '',
    lastname: agent?.lastname || '',
    email: agent?.email || '',
    password: '',
    specialization: agent?.specialization || '',
    isactive: agent?.isactive ?? true,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (agent) {
        // Update existing agent
        const updateData: any = {
          firstname: formData.firstname,
          lastname: formData.lastname,
          email: formData.email,
          specialization: formData.specialization,
          isactive: formData.isactive,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await managerService.updateAgent(agent.supportagentid, updateData);
      } else {
        // Create new agent
        if (!formData.password) {
          setError('Password is required for new agents');
          setIsSubmitting(false);
          return;
        }
        const createData: AgentCreate = {
          firstname: formData.firstname,
          lastname: formData.lastname,
          email: formData.email,
          password: formData.password,
          specialization: formData.specialization,
          isactive: formData.isactive,
        };
        await managerService.createAgent(createData);
      }
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save agent');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {agent ? 'Edit Agent' : 'Create New Agent'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.firstname}
                  onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Last Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.lastname}
                  onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                className="input-field"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password {!agent && <span className="text-red-500">*</span>}
                {agent && <span className="text-sm text-gray-500">(leave blank to keep current)</span>}
              </label>
              <input
                type="password"
                className="input-field"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required={!agent}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Specialization
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Technical Support, Billing, etc."
                value={formData.specialization}
                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isactive"
                className="h-4 w-4 text-primary-600 border-gray-300 rounded"
                checked={formData.isactive}
                onChange={(e) => setFormData({ ...formData, isactive: e.target.checked })}
              />
              <label htmlFor="isactive" className="ml-2 text-sm text-gray-700">
                Active Agent
              </label>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary flex-1"
              >
                {isSubmitting ? 'Saving...' : agent ? 'Update Agent' : 'Create Agent'}
              </button>
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
