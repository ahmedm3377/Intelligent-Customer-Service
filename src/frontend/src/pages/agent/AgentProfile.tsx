import React, { useEffect, useState } from 'react';
import { agentService } from '../../services/agentService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import type { Agent } from '../../types';

export const AgentProfile: React.FC = () => {
  const [profile, setProfile] = useState<Agent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form state
  const [formData, setFormData] = useState({
    firstname: '',
    lastname: '',
    email: '',
    specialization: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const data = await agentService.getMyProfile();
      setProfile(data);
      setFormData({
        firstname: data.firstname,
        lastname: data.lastname,
        email: data.email,
        specialization: data.specialization || '',
      });
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsSaving(true);
      await agentService.updateMyProfile(formData);
      alert('Profile updated successfully!');
      await loadProfile();
      setIsEditing(false);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFormData({
        firstname: profile.firstname,
        lastname: profile.lastname,
        email: profile.email,
        specialization: profile.specialization || '',
      });
    }
    setIsEditing(false);
  };

  if (isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (error || !profile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error || 'Profile not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">👤 My Profile</h1>
        <p className="text-gray-600 mt-2">Manage your agent profile and preferences</p>
      </div>

      <div className="card">
        {!isEditing ? (
          // View Mode
          <div>
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                  {profile.firstname[0]}{profile.lastname[0]}
                </div>
                <div className="ml-4">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {profile.firstname} {profile.lastname}
                  </h2>
                  <p className="text-gray-600">{profile.specialization || 'Support Agent'}</p>
                  <span className={`inline-block mt-1 px-2 py-1 text-xs rounded ${
                    profile.isactive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {profile.isactive ? '✅ Active' : '❌ Inactive'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsEditing(true)}
                className="btn-primary"
              >
                ✏️ Edit Profile
              </button>
            </div>

            <div className="space-y-4">
              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Agent ID</h3>
                <p className="text-lg text-gray-800">#{profile.supportagentid}</p>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Email Address</h3>
                <p className="text-lg text-gray-800">{profile.email}</p>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-1">First Name</h3>
                <p className="text-lg text-gray-800">{profile.firstname}</p>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Last Name</h3>
                <p className="text-lg text-gray-800">{profile.lastname}</p>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-sm font-medium text-gray-500 mb-1">Specialization</h3>
                <p className="text-lg text-gray-800">{profile.specialization || 'Not specified'}</p>
              </div>
            </div>
          </div>
        ) : (
          // Edit Mode
          <form onSubmit={handleSubmit}>
            <h2 className="text-xl font-semibold mb-6">Edit Profile Information</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  First Name *
                </label>
                <input
                  type="text"
                  value={formData.firstname}
                  onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={formData.lastname}
                  onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specialization
                </label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Technical Support, Billing, Account Management"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                type="submit"
                disabled={isSaving}
                className="btn-primary"
              >
                {isSaving ? 'Saving...' : '💾 Save Changes'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
