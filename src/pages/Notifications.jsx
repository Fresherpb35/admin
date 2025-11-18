import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { fetchNotificationStats, fetchNotifications, sendPushNotification } from '../api/admin';
import { BellIcon, ArrowPathIcon, CheckIcon, EyeIcon, ChartBarIcon, DocumentTextIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';

export default function NotificationsPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'general',
    userIds: '',
    appId: '',
    expires_at: '',
  });

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const [statsData, notificationsData] = await Promise.all([
          fetchNotificationStats(token),
          fetchNotifications(token),
        ]);
        if (!isMounted) return;
        setStats(statsData || null);
        setNotifications((notificationsData || []).slice(0, 20));
      } catch (err) {
        if (isMounted) toast.error(err.message || 'Failed to load notifications');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (token) load();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toast.error('Title and message are required');
      return;
    }

    const payload = {
      title: form.title.trim(),
      message: form.message.trim(),
      type: form.type || 'general',
      appId: form.appId || undefined,
      userIds: form.userIds
        ? form.userIds
            .split(',')
            .map((id) => id.trim())
            .filter(Boolean)
        : undefined,
      data: {},
    };

    if (form.expires_at) {
      payload.data.expires_at = new Date(form.expires_at).toISOString();
    }

    setSending(true);
    try {
      const created = await sendPushNotification(token, payload);
      toast.success('Notification sent successfully');
      setForm({ title: '', message: '', type: 'general', userIds: '', appId: '', expires_at: '' });
      if (created) {
        setNotifications((prev) => [created, ...prev].slice(0, 20));
      }
    } catch (err) {
      toast.error(err.message || 'Failed to send notification');
    } finally {
      setSending(false);
    }
  };

  const audienceLabel = useMemo(
    () => (form.userIds ? 'Specific users' : 'All active users'),
    [form.userIds],
  );

  const getTypeColor = (type) => {
    const colors = {
      general: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
      announcement: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      app_update: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      maintenance: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    };
    return colors[type] || colors.general;
  };

  const StatCardSkeleton = () => (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 animate-pulse">
      <div className="h-4 w-24 rounded bg-slate-800/70 mb-3" />
      <div className="h-8 w-16 rounded bg-slate-900/70" />
    </div>
  );

  const NotificationSkeleton = () => (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <div className="h-4 w-32 rounded bg-slate-800/70" />
          <div className="h-4 w-48 rounded bg-slate-900/70" />
          <div className="h-3 w-64 rounded bg-slate-900/70" />
        </div>
        <div className="space-y-1">
          <div className="h-3 w-16 rounded bg-slate-900/70" />
          <div className="h-3 w-12 rounded bg-slate-900/70" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">Push Notifications</h1>
          <p className="text-base text-slate-400 max-w-2xl">
            Send targeted push notifications to users and monitor engagement metrics
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {loading && !stats ? (
          Array.from({ length: 4 }).map((_, idx) => (
            <StatCardSkeleton key={idx} />
          ))
        ) : stats ? (
          <>
            <StatCard 
              label="Total Sent" 
              value={stats.total_notifications} 
              icon={<BellIcon className="w-5 h-5" />}
              trend="+12%"
            />
            <StatCard 
              label="Delivered" 
              value={stats.total_delivered} 
              icon={<CheckIcon className="w-5 h-5" />}
              trend="+8%"
            />
            <StatCard 
              label="Read" 
              value={stats.total_read} 
              icon={<EyeIcon className="w-5 h-5" />}
              trend="+15%"
            />
            <StatCard 
              label="Read Rate" 
              value={`${stats.read_rate}%`} 
              icon={<ChartBarIcon className="w-5 h-5" />}
              trend="+3%"
            />
          </>
        ) : (
          <div className="col-span-2 lg:col-span-4 text-center py-8">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-3">
              <ChartBarIcon className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-sm text-slate-400">No notification stats available yet</p>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Send Notification Form */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center">
              <BellIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">Compose Notification</h2>
              <p className="text-sm text-slate-400">Create and send push notifications to users</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center justify-between">
                <span>Notification Title</span>
                <span className="text-xs text-slate-500">{form.title.length}/120</span>
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={120}
                placeholder="Enter a compelling headline..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center justify-between">
                <span>Message Content</span>
                <span className="text-xs text-slate-500">{form.message.length}/500</span>
              </label>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                placeholder="Write the main content of your notification..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none transition-colors duration-200"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">Notification Type</label>
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
                >
                  <option value="general">General</option>
                  <option value="announcement">Announcement</option>
                  <option value="app_update">App Update</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">App ID (Optional)</label>
                <input
                  name="appId"
                  value={form.appId}
                  onChange={handleChange}
                  placeholder="Specific app reference"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Target Audience</label>
              <input
                name="userIds"
                value={form.userIds}
                onChange={handleChange}
                placeholder="Comma-separated user IDs. Leave empty for broadcast."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
              />
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Current audience: <span className="font-medium text-slate-300">{audienceLabel}</span>
                </p>
                {form.userIds && (
                  <span className="text-xs text-sky-400 font-medium">
                    {form.userIds.split(',').filter(Boolean).length} users selected
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">Expiration Date (Optional)</label>
              <input
                type="datetime-local"
                name="expires_at"
                value={form.expires_at}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
              />
              <p className="text-xs text-slate-500">
                Set when this notification should expire and stop showing to users
              </p>
            </div>

            <button
              type="submit"
              disabled={sending || !form.title.trim() || !form.message.trim()}
              className="inline-flex items-center justify-center space-x-2 w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-3.5 text-sm font-semibold text-white hover:from-sky-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-[1.02]"
            >
              {sending ? (
                <>
                  <ArrowPathIcon className="w-4 h-4 animate-spin" />
                  <span>Sending Notification...</span>
                </>
              ) : (
                <>
                  <PaperAirplaneIcon className="w-4 h-4" />
                  <span>Send Push Notification</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Recent Notifications */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <DocumentTextIcon className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-100">Recent Notifications</h2>
                <p className="text-sm text-slate-400">Latest 20 notifications sent</p>
              </div>
            </div>
            <div className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700">
              <span className="text-sm font-medium text-slate-300">{notifications.length}</span>
            </div>
          </div>

          {loading && notifications.length === 0 ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <NotificationSkeleton key={idx} />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                <BellIcon className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="text-lg font-semibold text-slate-300 mb-2">No notifications yet</h3>
              <p className="text-sm text-slate-400 max-w-sm">
                Send your first push notification to start engaging with your users
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 hover:border-slate-700 transition-all duration-200 group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border ${getTypeColor(notification.type)}`}>
                          {notification.type || 'general'}
                        </span>
                        {notification.app_id && (
                          <span className="inline-flex items-center rounded-full bg-sky-500/10 px-2 py-1 text-xs font-medium text-sky-300 border border-sky-500/20">
                            App: {notification.app_id}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-slate-100 mb-1 group-hover:text-sky-100 transition-colors duration-200">
                        {notification.title}
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed line-clamp-2">
                        {notification.message}
                      </p>
                    </div>
                    <div className="flex flex-col items-end text-right space-y-1 flex-shrink-0">
                      <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                        {notification.sent_at ? new Date(notification.sent_at).toLocaleDateString() : ''}
                      </span>
                      <span className="text-xs text-slate-600">
                        {notification.sent_at ? new Date(notification.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 hover:border-slate-700 transition-colors duration-200">
      <div className="flex items-center justify-between mb-3">
        <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center">
          <span className="text-sm">{icon}</span>
        </div>
        {trend && (
          <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
            {trend}
          </span>
        )}
      </div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400 mb-1">{label}</p>
      <p className="text-2xl font-bold text-slate-50">{value}</p>
    </div>
  );
}