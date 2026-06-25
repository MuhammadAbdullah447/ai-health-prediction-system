import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Activity, History, MapPin, Pill, MessageSquare, LogOut, LayoutDashboard, BarChart2 } from 'lucide-react';

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const username = localStorage.getItem('username') || 'User';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'History', path: '/history', icon: History },
    { name: 'Hospitals', path: '/hospitals', icon: MapPin },
    { name: 'Medicine', path: '/medicine', icon: Pill },
    { name: 'Chatbot', path: '/chatbot', icon: MessageSquare },
    { name: 'Analytics', path: '/analytics', icon: BarChart2 },
  ];

  if (location.pathname === '/login' || location.pathname === '/signup') return null;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left: Brand */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center">
              <Activity className="h-8 w-8 text-medical" />
              <span className="ml-2 text-xl font-bold text-gray-900 hidden lg:inline">HealthPredict AI</span>
            </Link>
          </div>

          {/* Center: Navigation Links */}
          <div className="hidden md:flex items-center justify-center flex-1 min-w-0">
            <div className="flex items-center gap-1 lg:gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`inline-flex items-center px-2 py-2 lg:px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    location.pathname === item.path
                      ? 'text-medical bg-indigo-50'
                      : 'text-gray-500 hover:text-medical hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="mr-1.5 h-4 w-4" />
                  {item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Right: User Info & Logout */}
          <div className="flex items-center flex-shrink-0 gap-3">
            <div className="hidden sm:flex flex-col items-end leading-tight mr-1">
              <span className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Logged in as</span>
              <span className="text-sm font-bold text-gray-900 whitespace-nowrap">{username}</span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-all shadow-sm"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span className="hidden lg:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
