import React, { useState } from 'react';
import { agentService, type KnowledgeBaseResult } from '../../services/agentService';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const KnowledgeBase: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<KnowledgeBaseResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (searchQuery.trim().length < 3) {
      setError('Please enter at least 3 characters');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const response = await agentService.searchKnowledgeBase(searchQuery);
      setResults(response.results);
      setHasSearched(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to search knowledge base');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">📚 Knowledge Base</h1>
        <p className="text-gray-600 mt-2">
          Search for solutions, documentation, and company policies
        </p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for articles, solutions, policies... (min 3 characters)"
            className="input-field flex-1"
          />
          <button
            type="submit"
            disabled={isLoading || searchQuery.trim().length < 3}
            className="btn-primary"
          >
            {isLoading ? 'Searching...' : '🔍 Search'}
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {isLoading && <LoadingSpinner />}

      {/* Search Results */}
      {!isLoading && hasSearched && (
        <div>
          <div className="mb-4">
            <p className="text-gray-600">
              Found {results.length} result{results.length !== 1 ? 's' : ''} for "{searchQuery}"
            </p>
          </div>

          {results.length === 0 ? (
            <div className="card text-center py-12">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No Results Found</h3>
              <p className="text-gray-600">
                Try different keywords or check your spelling
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((result) => (
                <div key={result.id} className="card hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-semibold text-gray-800">{result.title}</h3>
                    <span className="badge-info text-xs">{result.category}</span>
                  </div>
                  <p className="text-gray-700 mb-4 line-clamp-3">{result.content}</p>
                  <a
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                  >
                    Read Full Article →
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Helpful Tips */}
      {!hasSearched && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-2">💡 Search Tips</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Use specific keywords</li>
              <li>• Try different word variations</li>
              <li>• Use quotes for exact phrases</li>
              <li>• Check spelling and grammar</li>
            </ul>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-800 mb-2">🔥 Popular Topics</h3>
            <div className="flex flex-wrap gap-2 mt-2">
              {['Password Reset', 'Billing', 'Account Security', 'Refund Policy', 'Technical Issues'].map(
                (topic) => (
                  <button
                    key={topic}
                    onClick={() => {
                      setSearchQuery(topic);
                    }}
                    className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700"
                  >
                    {topic}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
