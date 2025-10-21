import React, { useState } from 'react';
import apiClient from '../../services/api';

export const AgentDebug: React.FC = () => {
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (test: string, status: 'success' | 'error', data: any) => {
    setResults(prev => [...prev, { test, status, data, time: new Date().toISOString() }]);
  };

  const runTests = async () => {
    setResults([]);
    setIsLoading(true);

    // Test 1: Check backend connectivity
    try {
      const response = await fetch('http://localhost:8000/docs');
      addResult('Backend Connectivity', 'success', `Backend responding (${response.status})`);
    } catch (err: any) {
      addResult('Backend Connectivity', 'error', err.message);
    }

    // Test 2: Check auth token
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    addResult('Auth Token Check', token ? 'success' : 'error', {
      token: token ? 'Present' : 'Missing',
      user: user ? JSON.parse(user) : 'Missing'
    });

    // Test 3: Try agent tickets endpoint
    try {
      const response = await apiClient.get('/agent/tickets?limit=1');
      addResult('GET /agent/tickets', 'success', `${response.data.length} tickets`);
    } catch (err: any) {
      addResult('GET /agent/tickets', 'error', {
        status: err.response?.status,
        detail: err.response?.data?.detail,
        message: err.message
      });
    }

    // Test 4: Try AI-referred endpoint
    try {
      const response = await apiClient.get('/agent/tickets/ai-referred?limit=1');
      addResult('GET /agent/tickets/ai-referred', 'success', `${response.data.length} tickets`);
    } catch (err: any) {
      addResult('GET /agent/tickets/ai-referred', 'error', {
        status: err.response?.status,
        detail: err.response?.data?.detail,
        message: err.message
      });
    }

    // Test 5: Try profile endpoint
    try {
      const response = await apiClient.get('/agent/profile');
      addResult('GET /agent/profile', 'success', response.data);
    } catch (err: any) {
      addResult('GET /agent/profile', 'error', {
        status: err.response?.status,
        detail: err.response?.data?.detail,
        message: err.message
      });
    }

    setIsLoading(false);
  };

  const testLogin = async () => {
    setResults([]);
    setIsLoading(true);

    try {
      const response = await apiClient.post('/auth/agent-login', {
        email: 'agent@company.com',
        password: 'agentpass123'
      });
      addResult('POST /auth/agent-login', 'success', response.data);
      
      // Save token
      if (response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
        addResult('Token Save', 'success', 'Token saved to localStorage');
      }
    } catch (err: any) {
      addResult('POST /auth/agent-login', 'error', {
        status: err.response?.status,
        detail: err.response?.data?.detail,
        message: err.message
      });
    }

    setIsLoading(false);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">🔧 Agent API Diagnostic</h1>
        <p className="text-gray-600 mt-2">
          Test agent endpoints and debug connection issues
        </p>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Quick Info</h2>
        <div className="space-y-2 text-sm">
          <div>
            <span className="font-medium">API Base URL:</span>{' '}
            <code className="bg-gray-100 px-2 py-1 rounded">
              {import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'}
            </code>
          </div>
          <div>
            <span className="font-medium">Token:</span>{' '}
            <code className="bg-gray-100 px-2 py-1 rounded">
              {localStorage.getItem('token') ? '✅ Present' : '❌ Missing'}
            </code>
          </div>
          <div>
            <span className="font-medium">User:</span>{' '}
            <code className="bg-gray-100 px-2 py-1 rounded">
              {localStorage.getItem('user') || '❌ Missing'}
            </code>
          </div>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Actions</h2>
        <div className="flex gap-2">
          <button
            onClick={testLogin}
            disabled={isLoading}
            className="btn-primary"
          >
            🔐 Test Agent Login
          </button>
          <button
            onClick={runTests}
            disabled={isLoading}
            className="btn-secondary"
          >
            🧪 Run All Tests
          </button>
          <button
            onClick={() => {
              localStorage.clear();
              setResults([]);
              addResult('Clear Storage', 'success', 'LocalStorage cleared');
            }}
            className="btn-secondary"
          >
            🗑️ Clear Storage
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="card text-center py-8">
          <div className="text-4xl mb-2">⏳</div>
          <p>Running tests...</p>
        </div>
      )}

      {results.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Test Results</h2>
          <div className="space-y-3">
            {results.map((result, idx) => (
              <div
                key={idx}
                className={`p-4 rounded border ${
                  result.status === 'success'
                    ? 'bg-green-50 border-green-200'
                    : 'bg-red-50 border-red-200'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="font-semibold">
                    {result.status === 'success' ? '✅' : '❌'} {result.test}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(result.time).toLocaleTimeString()}
                  </span>
                </div>
                <pre className="text-xs bg-white p-2 rounded overflow-auto">
                  {JSON.stringify(result.data, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
