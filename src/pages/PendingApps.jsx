import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  CheckCircleIcon,
  UserIcon,
  TagIcon,
  CalendarIcon,
  ChevronDownIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import { fetchPendingApps, updateAppStatus } from '../api/admin';

export default function PendingAppsPage() {
  const { token } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [rejectingApp, setRejectingApp] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [openDropdownId, setOpenDropdownId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const data = await fetchPendingApps(token);
        if (!isMounted) return;
        setApps(data || []);
      } catch (err) {
        if (isMounted) toast.error(err.message || 'Failed to load pending apps');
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
        // Clear any previous rejection reason when publishing
        payload.rejection_reason = null;
      }
      
      await updateAppStatus(token, appId, payload);
      setApps((prev) => prev.filter((app) => app.id !== appId));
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

  const SkeletonCard = () => (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <div className="h-5 w-48 rounded bg-slate-800/70" />
          <div className="h-4 w-64 rounded bg-slate-900/70" />
          <div className="flex gap-4">
            <div className="h-4 w-32 rounded bg-slate-900/70" />
            <div className="h-4 w-24 rounded bg-slate-900/70" />
            <div className="h-4 w-40 rounded bg-slate-900/70" />
          </div>
        </div>
        <div className="flex gap-2 ml-4">
          <div className="h-9 w-24 rounded-lg bg-slate-900/70" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">App Review Queue</h1>
          <p className="text-base text-slate-400 max-w-2xl">
            Review and approve or reject app submissions from developers
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700">
            <span className="text-sm font-medium text-slate-300">
              {apps.length} Pending {apps.length === 1 ? 'App' : 'Apps'}
            </span>
          </div>
        </div>
      </div>

      {/* Apps List */}
      <div className="space-y-4">
        {loading ? (
          // Loading Skeletons
          Array.from({ length: 3 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))
        ) : apps.length === 0 ? (
          // Empty State
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-12 text-center">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircleIcon className="w-8 h-8 text-green-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-slate-100">All caught up!</h3>
                <p className="text-slate-400 max-w-sm">
                  There are no pending apps waiting for review. New submissions will appear here.
                </p>
              </div>
            </div>
          </div>
        ) : (
          // Apps List
          apps.map((app) => (
            <div
              key={app.id}
              className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 hover:border-slate-700 transition-colors duration-200"
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                {/* App Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold text-slate-300">
                        {app.name?.charAt(0)?.toUpperCase() || 'A'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-lg font-semibold text-slate-100 truncate">
                          {app.name}
                        </h3>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                          Pending Review
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 font-mono truncate mb-3">
                        {app.package_name}
                      </p>
                      
                      {/* Metadata */}
                      <div className="flex flex-wrap gap-4 text-sm">
                        {app.developer && (
                          <div className="flex items-center space-x-2">
                            <UserIcon className="w-4 h-4 text-slate-500" />
                            <span className="text-slate-300">{app.developer.name}</span>
                          </div>
                        )}
                        {app.category && (
                          <div className="flex items-center space-x-2">
                            <TagIcon className="w-4 h-4 text-slate-500" />
                            <span className="text-slate-300 capitalize">{app.category}</span>
                          </div>
                        )}
                        <div className="flex items-center space-x-2">
                          <CalendarIcon className="w-4 h-4 text-slate-500" />
                          <span className="text-slate-300">
                            {app.created_at ? new Date(app.created_at).toLocaleDateString() : '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => toggleDropdown(app.id)}
                    disabled={updatingId === app.id}
                    className="inline-flex items-center justify-center space-x-2 px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-800 text-sm font-medium text-slate-200 hover:bg-slate-700/60 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 min-w-[120px]"
                  >
                    {updatingId === app.id ? (
                      <>
                        <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <span>Actions</span>
                        <ChevronDownIcon
                          className={`w-4 h-4 transition-transform duration-200 ${openDropdownId === app.id ? 'rotate-180' : ''}`}
                        />
                      </>
                    )}
                  </button>

                  {/* Dropdown Menu */}
                  {openDropdownId === app.id && (
                    <div className="absolute right-0 top-12 z-10 w-48 rounded-xl border border-slate-700 bg-slate-900 shadow-lg py-1">
                      <button
                        onClick={() => handleUpdateStatus(app.id, 'published')}
                        className="flex items-center space-x-2 w-full px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800 transition-colors duration-150"
                      >
                        <CheckIcon className="w-4 h-4 text-green-400" />
                        <span className="text-green-400 font-medium">Publish App</span>
                      </button>
                      
                      <button
                        onClick={() => openRejectDialog(app, 'suspend')}
                        className="flex items-center space-x-2 w-full px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800 transition-colors duration-150"
                      >
                        <ExclamationTriangleIcon className="w-4 h-4 text-amber-400" />
                        <span className="text-amber-400 font-medium">Suspend App</span>
                      </button>
                      
                      <button
                        onClick={() => openRejectDialog(app, 'reject')}
                        className="flex items-center space-x-2 w-full px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800 transition-colors duration-150 border-t border-slate-700"
                      >
                        <XMarkIcon className="w-4 h-4 text-red-400" />
                        <span className="text-red-400 font-medium">Reject App</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Rejection Dialog */}
      {rejectingApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 w-full max-w-md">
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-3 mb-2">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      rejectingApp?.action === 'suspend'
                        ? 'bg-amber-500/20'
                        : 'bg-red-500/20'
                    }`}
                  >
                    {rejectingApp?.action === 'suspend' ? (
                      <ExclamationTriangleIcon className="w-4 h-4 text-amber-400" />
                    ) : (
                      <XMarkIcon className="w-4 h-4 text-red-400" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100">
                    {rejectingApp?.action === 'suspend' ? 'Suspend App' : 'Reject App Submission'}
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
                      : 'bg-red-500 hover:bg-red-400'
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