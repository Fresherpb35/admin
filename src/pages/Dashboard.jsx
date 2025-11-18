import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { fetchAnalytics, fetchActivities } from '../api/admin';
import { ChartBarIcon } from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const { token } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const [analyticsData, activitiesData] = await Promise.all([
          fetchAnalytics(token),
          fetchActivities(token),
        ]);

        if (!isMounted) return;
        setAnalytics(analyticsData);
        setActivities(activitiesData);
      } catch (err) {
        if (isMounted) toast.error(err.message || 'Failed to load analytics');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (token) load();

    return () => {
      isMounted = false;
    };
  }, [token]);

  if (loading || !analytics) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-lg bg-slate-800 animate-pulse" />
        <div className="grid gap-5 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-slate-900 border border-slate-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">
            Dashboard
          </h1>
          <p className="mt-2 text-base text-slate-400 max-w-2xl">
            Monitor platform performance, user growth, and application activity in real-time.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <div className="inline-flex items-center px-4 py-2 rounded-lg bg-slate-800 border border-slate-700">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse mr-2" />
            <span className="text-sm font-medium text-slate-300">Live</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-5 md:grid-cols-3">
        <StatCard
          label="Total Users"
          value={analytics.totalUsers ?? 0}
          hint="Registered users"
          trend="+12%"
        />
        <StatCard
          label="Total Apps"
          value={analytics.totalApps ?? 0}
          hint="Published apps"
          trend="+5%"
        />
        <StatCard
          label="Total Downloads"
          value={analytics.totalDownloads ?? 0}
          hint="Across all apps"
          trend="+23%"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel 
          title="Recent Signups" 
          action={{ label: "View all", onClick: () => {} }}
        >
          {analytics.recentSignups?.length ? (
            <div className="space-y-3">
              {analytics.recentSignups.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800/50 transition-colors duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                      <span className="text-xs font-medium text-slate-300">
                        {user.name?.charAt(0) || 'U'}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-100">
                        {user.name || 'Unknown User'}
                      </span>
                      <span className="text-sm text-slate-400">
                        {user.email}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-500 bg-slate-800 px-2 py-1 rounded">
                    {new Date(user.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No recent signups" />
          )}
        </Panel>

        <Panel 
          title="Recent Apps" 
          action={{ label: "View all", onClick: () => {} }}
        >
          {analytics.recentApps?.length ? (
            <div className="space-y-3">
              {analytics.recentApps.map((app) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800/50 transition-colors duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${
                      app.status === 'published' ? 'bg-green-400' : 
                      app.status === 'pending' ? 'bg-yellow-400' : 'bg-slate-400'
                    }`} />
                    <div className="flex flex-col">
                      <span className="font-medium text-slate-100">
                        {app.name}
                      </span>
                      <span className="text-sm text-slate-400 capitalize">
                        {app.status}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-500 bg-slate-800 px-2 py-1 rounded">
                    {new Date(app.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState message="No recent apps" />
          )}
        </Panel>
      </div>

      {/* Activity Panel */}
      <Panel 
        title="Recent Activity" 
        action={{ label: "View all", onClick: () => {} }}
      >
        {activities.length ? (
          <div className="space-y-3">
            {activities.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800/50 transition-colors duration-200"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 rounded-full bg-blue-400" />
                  <div className="flex flex-col">
                    <span className="font-medium text-slate-100">
                      {item.action}
                    </span>
                    <span className="text-sm text-slate-500">
                      {item.user} · {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="text-xs font-medium text-slate-400 bg-slate-800 px-2 py-1 rounded">
                  {new Date(item.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No recent activity" />
        )}
      </Panel>
    </div>
  );
}

function StatCard({ label, value, hint, trend }) {
  const formatValue = (val) => {
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
    return val.toString();
  };

  return (
    <div className="relative rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-sm hover:border-slate-700 transition-colors duration-200">
      {trend && (
        <div className="absolute top-4 right-4 flex items-center space-x-1">
          <span className="text-xs font-medium text-green-400">{trend}</span>
        </div>
      )}
      <p className="text-sm font-medium uppercase tracking-wide text-slate-400 mb-2">
        {label}
      </p>
      <p className="text-3xl font-bold text-slate-50 mb-1">
        {formatValue(value)}
      </p>
      <p className="text-sm text-slate-500">{hint}</p>
    </div>
  );
}

function Panel({ title, children, action }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
        {action && (
          <button 
            onClick={action.onClick}
            className="text-sm font-medium text-slate-400 hover:text-slate-300 transition-colors duration-200"
          >
            {action.label}
          </button>
        )}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center h-32 text-center">
      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mb-3">
        <ChartBarIcon className="w-6 h-6 text-slate-500" />
      </div>
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}