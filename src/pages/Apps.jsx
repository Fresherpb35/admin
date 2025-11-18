import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { fetchApps, updateAppStatus } from '../api/admin';
import { 
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
  CheckIcon,
  NoSymbolIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { ArrowPathIcon as LoadingIcon } from '@heroicons/react/24/solid';

export default function AppsPage() {
  const { token } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [rejectingApp, setRejectingApp] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const data = await fetchApps(token);
        if (!isMounted) return;
        setApps(data || []);
      } catch (err) {
        if (isMounted) toast.error(err.message || 'Failed to load apps');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (token) load();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleUpdateStatus = async (appId, status, reason = null) => {
    setUpdatingId(appId);
    setOpenDropdownId(null);
    try {
      const payload = { status };
      if (status === 'rejected' || status === 'suspended') {
        payload.rejection_reason = reason || 'No reason provided';
      } else if (status === 'published') {
        payload.rejection_reason = null;
      }
      
      await updateAppStatus(token, appId, payload);
      setApps((prev) => prev.map((app) => 
        app.id === appId ? { ...app, status } : app
      ));
      toast.success(`App ${status === 'published' ? 'published successfully' : status === 'suspended' ? 'suspended' : 'rejected'}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update app status');
    } finally {
      setUpdatingId(null);
      setRejectingApp(null);
      setRejectionReason('');
    }
  };

  const openRejectDialog = (app, action = 'reject') => {
    setRejectingApp({...app, action});
    setRejectionReason('');
    setOpenDropdownId(null);
  };

  const closeRejectDialog = () => {
    setRejectingApp(null);
    setRejectionReason('');
  };

  const handleRejectWithReason = (status = 'rejected') => {
    if (!rejectingApp) return;
    if (!rejectionReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    handleUpdateStatus(rejectingApp.id, status, rejectionReason.trim());
  };

  const toggleDropdown = (appId) => {
    setOpenDropdownId(openDropdownId === appId ? null : appId);
  };

  const filteredApps = useMemo(() => {
    return apps.filter((app) => {
      const matchesSearch = search
        ? (app.name || '').toLowerCase().includes(search.toLowerCase()) ||
          (app.package_name || '').toLowerCase().includes(search.toLowerCase())
        : true;
      const matchesStatus =
        statusFilter === 'all' ? true : (app.status || 'pending') === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [apps, search, statusFilter]);

  const getStatusBadgeClasses = (status) => {
    switch (status) {
      case 'published':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
      case 'pending':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      case 'rejected':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
      case 'suspended':
        return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
      default:
        return 'bg-slate-700/40 text-slate-200 border-slate-600/60';
    }
  };

  const StatusDropdown = ({ app }) => (
    <div className="relative">
      <button
        onClick={() => toggleDropdown(app.id)}
        disabled={updatingId === app.id}
        className="inline-flex items-center justify-center space-x-2 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-medium text-slate-200 hover:bg-slate-700/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 min-w-[100px]"
      >
        {updatingId === app.id ? (
          <>
            <LoadingIcon className="w-3 h-3 text-slate-400 animate-spin" />
            <span>Updating...</span>
          </>
        ) : (
          <>
            <span>Actions</span>
            <ChevronDownIcon 
              className={`w-3 h-3 transition-transform duration-200 ${openDropdownId === app.id ? 'rotate-180' : ''}`} 
            />
          </>
        )}
      </button>

      {openDropdownId === app.id && (
        <div className="absolute right-0 top-10 z-10 w-44 rounded-xl border border-slate-700 bg-slate-900 shadow-lg py-1">
          {app.status !== 'published' && (
            <button
              onClick={() => handleUpdateStatus(app.id, 'published')}
              className="flex items-center space-x-2 w-full px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 transition-colors duration-150"
            >
              <CheckIcon className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Publish</span>
            </button>
          )}
          
          {app.status !== 'suspended' && (
            <button
              onClick={() => openRejectDialog(app, 'suspend')}
              className="flex items-center space-x-2 w-full px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 transition-colors duration-150"
            >
              <ExclamationTriangleIcon className="w-3 h-3 text-amber-400" />
              <span className="text-amber-400 font-medium">Suspend</span>
            </button>
          )}
          
          {app.status !== 'rejected' && (
            <button
              onClick={() => openRejectDialog(app, 'reject')}
              className="flex items-center space-x-2 w-full px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 transition-colors duration-150 border-t border-slate-700"
            >
              <XMarkIcon className="w-3 h-3 text-rose-400" />
              <span className="text-rose-400 font-medium">Reject</span>
            </button>
          )}
        </div>
      )}
    </div>
  );

  const SkeletonRow = () => (
    <tr className="border-t border-slate-800/80 animate-pulse">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-slate-800/70" />
          <div className="space-y-2">
            <div className="h-4 w-32 rounded bg-slate-800/70" />
            <div className="h-3 w-16 rounded bg-slate-900/70" />
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-40 rounded bg-slate-900/70" />
      </td>
      <td className="px-4 py-3">
        <div className="h-6 w-20 rounded-full bg-slate-900/70" />
      </td>
      <td className="px-4 py-3">
        <div className="space-y-2">
          <div className="h-4 w-24 rounded bg-slate-900/70" />
          <div className="h-3 w-32 rounded bg-slate-900/70" />
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-12 rounded bg-slate-900/70 ml-auto" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-12 rounded bg-slate-900/70 ml-auto" />
      </td>
      <td className="px-4 py-3">
        <div className="h-4 w-20 rounded bg-slate-900/70" />
      </td>
      <td className="px-4 py-3">
        <div className="h-8 w-24 rounded-lg bg-slate-900/70 ml-auto" />
      </td>
    </tr>
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">All Apps</h1>
          <p className="text-base text-slate-400 max-w-2xl">
            Browse and manage all apps in the store, across all statuses.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-4 w-4 text-slate-500" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or package..."
              className="w-full sm:w-64 pl-10 pr-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-40 px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">{apps.length}</div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Total Apps</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">
            {apps.filter(a => a.status === 'published').length}
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Published</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">
            {apps.filter(a => a.status === 'pending').length}
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Pending</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">
            {filteredApps.length}
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Filtered</div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/60 overflow-hidden">
        <div className="min-w-full overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-900/80 border-b border-slate-800">
              <tr className="text-left text-xs font-semibold text-slate-400">
                <th className="pl-6 pr-4 py-3">App</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Developer</th>
                <th className="px-4 py-3 text-right">Downloads</th>
                <th className="px-4 py-3 text-right">Rating</th>
                <th className="px-4 py-3">Created</th>
                <th className="pr-6 pl-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, index) => (
                  <SkeletonRow key={index} />
                ))
              ) : filteredApps.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
                        <FunnelIcon className="w-6 h-6 text-slate-500" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-base font-medium text-slate-300">No apps found</p>
                        <p className="text-sm text-slate-500 max-w-sm">
                          {search || statusFilter !== 'all' ? 'Try adjusting your search or filter terms' : 'No apps have been submitted yet'}
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id} className="border-t border-slate-800/80 hover:bg-slate-900/60 transition-colors duration-150 group">
                    <td className="pl-6 pr-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-semibold text-slate-200">
                          {app.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-100 truncate max-w-[200px]">
                            {app.name}
                          </span>
                          <span className="text-xs text-slate-500">v{app.version}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-300 font-mono text-xs truncate max-w-[220px]">
                      {app.package_name}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadgeClasses(
                          app.status
                        )}`}
                      >
                        {app.status || 'pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {app.developer ? (
                        <div className="flex flex-col">
                          <span className="text-slate-100 text-xs truncate max-w-[180px]">
                            {app.developer.name}
                          </span>
                          <span className="text-slate-500 text-[11px] truncate max-w-[180px]">
                            {app.developer.email}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-500 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-200 font-medium">
                      {app.downloads ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-200 font-medium">
                      {app.average_rating ? `${app.average_rating.toFixed(1)}★` : '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-300 text-xs">
                      {app.created_at ? new Date(app.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="pr-6 pl-4 py-3">
                      <div className="flex items-center justify-end space-x-2">
                        {app.download_url && (
                          <a
                            href={app.download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-600 hover:bg-sky-500 text-white border border-sky-500/70 transition-colors duration-200"
                          >
                            <ArrowDownTrayIcon className="w-3 h-3 mr-1" />
                            APK
                          </a>
                        )}
                        <StatusDropdown app={app} />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rejection Dialog */}
      {rejectingApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 w-full max-w-md">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-3 mb-2">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    rejectingApp?.action === 'suspend' 
                      ? 'bg-amber-500/20' 
                      : 'bg-rose-500/20'
                  }`}>
                    {rejectingApp?.action === 'suspend' ? (
                      <ExclamationTriangleIcon className="w-4 h-4 text-amber-400" />
                    ) : (
                      <XMarkIcon className="w-4 h-4 text-rose-400" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100">
                    {rejectingApp?.action === 'suspend' ? 'Suspend App' : 'Reject App'}
                  </h3>
                </div>
                <p className="text-sm text-slate-400">
                  {rejectingApp?.action === 'suspend' 
                    ? 'Please provide a reason for suspending this app. The developer will be notified.'
                    : 'Please provide a clear reason for rejecting this app. This will be shared with the developer.'}
                </p>
              </div>
              
              <div className="space-y-2">
                <label htmlFor="rejectionReason" className="block text-sm font-medium text-slate-300">
                  Reason for {rejectingApp?.action === 'suspend' ? 'suspension' : 'rejection'} (required)
                </label>
                <textarea
                  id="rejectionReason"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none"
                  rows={4}
                  placeholder="Provide specific details about what needs to be fixed or improved..."
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  onClick={closeRejectDialog}
                  className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-300 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleRejectWithReason(rejectingApp?.action === 'suspend' ? 'suspended' : 'rejected')}
                  disabled={!rejectionReason.trim()}
                  className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                    rejectingApp?.action === 'suspend' 
                      ? 'bg-amber-500 hover:bg-amber-400' 
                      : 'bg-rose-500 hover:bg-rose-400'
                  }`}
                >
                  {rejectingApp?.action === 'suspend' ? 'Suspend App' : 'Reject App'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}