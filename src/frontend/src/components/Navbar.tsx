import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'customer':
        return '/customer/dashboard';
      case 'agent':
        return '/agent/dashboard';
      case 'manager':
        return '/manager/dashboard';
      default:
        return '/';
    }
  };

  return (
    <nav className="bg-primary-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold">
            ShopEase Intelligent Customer Service
          </Link>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardLink()}
                  className="px-4 py-2 rounded hover:bg-primary-700 transition"
                >
                  Dashboard
                </Link>
                
                {/* AI Chat link for customers */}
                {user?.role === 'customer' && (
                  <Link
                    to="/customer/ai-chat"
                    className="px-4 py-2 rounded hover:bg-primary-700 transition flex items-center gap-1"
                  >
                    <span>🤖</span>
                    <span>AI Chat</span>
                  </Link>
                )}
                
                {/* Tickets link for customers */}
                {user?.role === 'customer' && (
                  <Link
                    to="/customer/tickets"
                    className="px-4 py-2 rounded hover:bg-primary-700 transition"
                  >
                    My Tickets
                  </Link>
                )}
                
                <span className="text-sm opacity-90">
                  {user?.email} ({user?.role})
                </span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-white text-primary-600 rounded hover:bg-gray-100 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded hover:bg-primary-700 transition"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 bg-white text-primary-600 rounded hover:bg-gray-100 transition"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
