import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

import {
  ChartBarIcon,
  UsersIcon,
  Squares2X2Icon,
  ExclamationTriangleIcon,
  Cog6ToothIcon,
  BellAlertIcon,
  ArrowRightOnRectangleIcon,
  XMarkIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline';

const navItems = [
  { name: 'Overview', to: '/dashboard', icon: ChartBarIcon, description: 'Platform analytics' },
  { name: 'Users', to: '/users', icon: UsersIcon, description: 'Manage users' },
  { name: 'All Apps', to: '/apps', icon: Squares2X2Icon, description: 'Browse all apps' },
  { name: 'Pending Apps', to: '/apps/pending', icon: Squares2X2Icon, description: 'Review submissions' },
  { name: 'Categories', to: '/categories', icon: Squares2X2Icon, description: 'Organize content' },
  { name: 'Flagged Reviews', to: '/reviews/flagged', icon: ExclamationTriangleIcon, description: 'Moderate content' },
  { name: 'Notifications', to: '/notifications', icon: BellAlertIcon, description: 'Push notifications' },
  { name: 'Settings', to: '/settings', icon: Cog6ToothIcon, description: 'Platform configuration' },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-950 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden sticky top-0 h-screen lg:flex lg:flex-col w-80 border-r border-slate-800 bg-slate-900/50 backdrop-blur-xl">
        {/* Header */}
        <div className="h-20 flex items-center px-6 border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">MiniAppStore Admin</h1>
              <p className="text-xs text-slate-400">Management Portal</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `group flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-800/80 text-slate-50 shadow-lg border border-slate-700/50'
                    : 'text-slate-300 hover:bg-slate-800/40 hover:text-slate-50 hover:translate-x-1'
                }`
              }
            >
              <div className={`p-2 rounded-lg transition-colors duration-200 ${
                ({ isActive }) => isActive ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-800/50 text-slate-400 group-hover:bg-sky-500/20 group-hover:text-sky-400'
              }`}>
                <item.icon className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span>{item.name}</span>
                <span className="text-xs text-slate-500 group-hover:text-slate-400">
                  {item.description}
                </span>
              </div>
            </NavLink>
          ))}
        </nav>

        {/* User Section */}
        <div className="border-t border-slate-800/80 p-6 bg-slate-900/30">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg">
              <span className="text-lg font-semibold text-white">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-100 truncate">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center space-x-2 rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800/60 hover:border-slate-600 transition-all duration-200"
          >
            <ArrowRightOnRectangleIcon className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-80 bg-slate-900 border-r border-slate-800 transform transition-transform duration-300">
            {/* Mobile Header */}
            <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight">AppStore Admin</h1>
                  <p className="text-xs text-slate-400">Management Portal</p>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-800/60 transition-colors duration-200"
              >
                <XMarkIcon className="h-6 w-6 text-slate-400" />
              </button>
            </div>

            {/* Mobile Navigation */}
            <nav className="px-4 py-6 space-y-2 overflow-y-auto h-[calc(100vh-12rem)]">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-slate-800/80 text-slate-50 shadow-lg border border-slate-700/50'
                        : 'text-slate-300 hover:bg-slate-800/40 hover:text-slate-50'
                    }`
                  }
                >
                  <div className={`p-2 rounded-lg transition-colors duration-200 ${
                    ({ isActive }) => isActive ? 'bg-sky-500/20 text-sky-400' : 'bg-slate-800/50 text-slate-400 group-hover:bg-sky-500/20 group-hover:text-sky-400'
                  }`}>
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col">
                    <span>{item.name}</span>
                    <span className="text-xs text-slate-500 group-hover:text-slate-400">
                      {item.description}
                    </span>
                  </div>
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-xl flex items-center px-6 justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-800/60 transition-colors duration-200"
            >
              <Bars3Icon className="h-6 w-6 text-slate-400" />
            </button>
            <div className="lg:hidden flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-lg font-bold">AppStore Admin</span>
            </div>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 text-sm text-slate-300 bg-slate-800/40 rounded-xl px-4 py-2 border border-slate-700/50">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <span className="text-sm font-semibold text-white">
                  {user?.name?.charAt(0)?.toUpperCase() || 'A'}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium text-slate-100 truncate max-w-[120px]">
                  {user?.name || 'Administrator'}
                </span>
                <span className="text-xs text-slate-400 truncate max-w-[120px]">{user?.email}</span>
              </div>
            </div>
            
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg border border-slate-700 text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 transition-colors duration-200"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 text-slate-100 overflow-y-auto bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
          <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}