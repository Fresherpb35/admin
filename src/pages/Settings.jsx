import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { createBackup, restoreBackup, updateSettings, listBackups } from '../api/admin';
import { formatDistanceToNow } from 'date-fns';
import { 
  Cog6ToothIcon,
  ArrowDownTrayIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export default function SettingsPage() {
  const { token } = useAuth();
  const [saving, setSaving] = useState(false);
  const [backupLoading, setBackupLoading] = useState(false);
  const [restoreLoading, setRestoreLoading] = useState(false);
  const [form, setForm] = useState({
    platformName: 'Mini App Store',
    maintenanceMode: false,
  });

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSettings(token, form);
      toast.success('Settings updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  const [backups, setBackups] = useState([]);
  const [selectedBackup, setSelectedBackup] = useState(null);

  // Load backups on component mount
  useEffect(() => {
    const loadBackups = async () => {
      try {
        const backupList = await listBackups(token);
        setBackups(backupList);
      } catch (error) {
        console.error('Error loading backups:', error);
        toast.error('Failed to load backups');
      }
    };
    
    if (token) {
      loadBackups();
    }
  }, [token]);

  const handleBackup = async () => {
    setBackupLoading(true);
    try {
      const data = await createBackup(token);
      // Refresh the backups list
      const backupList = await listBackups(token);
      setBackups(backupList);
      
      toast.success(
        <div>
          <p className="font-medium">Backup created successfully!</p>
          <p className="text-sm opacity-80">ID: {data.id}</p>
          {data.downloadUrl && (
            <a 
              href={data.downloadUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline text-sm block mt-1"
            >
              Download Backup
            </a>
          )}
        </div>,
        { duration: 5000 }
      );
    } catch (err) {
      console.error('Backup error:', err);
      toast.error(err.message || 'Failed to create backup');
    } finally {
      setBackupLoading(false);
    }
  };

  const handleRestore = async () => {
    if (!selectedBackup) {
      toast.error('Please select a backup to restore');
      return;
    }

    if (!window.confirm(`Are you sure you want to restore from backup "${selectedBackup.name}"? This action will overwrite current data and cannot be undone.`)) {
      return;
    }
    
    setRestoreLoading(true);
    try {
      const result = await restoreBackup(token, selectedBackup.id);
      toast.success(
        <div>
          <p className="font-medium">System restore completed successfully!</p>
          <p className="text-sm opacity-80">
            {Object.entries(result.results || {}).map(([table, { success, recordsRestored }]) => (
              <span key={table} className="block">
                {table}: {success ? `${recordsRestored} records restored` : 'Failed'}
              </span>
            ))}
          </p>
        </div>,
        { duration: 10000 }
      );
      
      // Refresh the backups list after restore
      const backupList = await listBackups(token);
      setBackups(backupList);
    } catch (err) {
      console.error('Restore error:', err);
      toast.error(err.message || 'Failed to restore backup');
    } finally {
      setRestoreLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">Platform Settings</h1>
          <p className="text-base text-slate-400 max-w-2xl">
            Configure global platform settings and manage system operations
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* General Settings */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center">
              <Cog6ToothIcon className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">General Settings</h2>
              <p className="text-sm text-slate-400">Basic platform configuration</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-300">Platform Name</label>
              <input
                name="platformName"
                value={form.platformName}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
                placeholder="Enter your platform name..."
              />
              <p className="text-xs text-slate-500">
                This name appears throughout the platform and in client applications
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex items-start space-x-4">
                <div className="flex items-center h-5 mt-0.5">
                  <input
                    id="maintenanceMode"
                    name="maintenanceMode"
                    type="checkbox"
                    checked={form.maintenanceMode}
                    onChange={handleChange}
                    className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-sky-500 focus:ring-2"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <label htmlFor="maintenanceMode" className="text-sm font-semibold text-slate-100 block mb-1">
                    Maintenance Mode
                  </label>
                  <p className="text-sm text-slate-400">
                    When enabled, the platform will display maintenance notices and limit user operations
                  </p>
                  {form.maintenanceMode && (
                    <div className="mt-3 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                      <div className="flex items-center space-x-2">
                        <ExclamationTriangleIcon className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm font-medium text-yellow-300">Maintenance mode is active</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center space-x-2 w-full rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white hover:bg-sky-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {saving ? (
                <>
                  <ArrowPathIcon className="w-4 h-4 animate-spin" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <CheckCircleIcon className="w-4 h-4" />
                  <span>Save Settings</span>
                </>
              )}
            </button>
          </form>
        </section>

        {/* Backup & Restore */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-sm">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <ArrowDownTrayIcon className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">Backup & Restore</h2>
              <p className="text-sm text-slate-400">Manage system backups and data restoration</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-slate-300 mb-2">Create New Backup</h3>
                <p className="text-sm text-slate-400 mb-4">Create a complete backup of all platform data including apps, users, and settings.</p>
                <button
                  onClick={handleBackup}
                  disabled={backupLoading}
                  className="inline-flex items-center justify-center px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {backupLoading ? 'Creating Backup...' : 'Create Backup'}
                  {backupLoading && (
                    <ArrowPathIcon className="animate-spin -mr-1 ml-2 h-4 w-4 text-white" />
                  )}
                </button>
              </div>

              <div className="border-t border-slate-800 my-6"></div>

              <div>
                <h3 className="text-sm font-medium text-slate-300 mb-2">Restore from Backup</h3>
                <p className="text-sm text-slate-400 mb-4">Restore your platform data from a previous backup. This will overwrite all current data.</p>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-300">Select Backup</label>
                    <div className="relative">
                      <select
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors duration-200 appearance-none pr-10"
                        value={selectedBackup?.id || ''}
                        onChange={(e) => {
                          const backup = backups.find(b => b.id === e.target.value);
                          setSelectedBackup(backup || null);
                        }}
                      >
                        <option value="">Select a backup...</option>
                        {backups.map((backup) => (
                          <option key={backup.id} value={backup.id}>
                            {backup.name} ({formatDistanceToNow(new Date(backup.createdAt), { addSuffix: true })})
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                        <ChevronDownIcon className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                  
                  {selectedBackup && (
                    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="text-slate-400">Backup ID:</div>
                        <div className="font-mono text-xs text-slate-300 truncate" title={selectedBackup.id}>
                          {selectedBackup.id}
                        </div>
                        
                        <div className="text-slate-400">Created:</div>
                        <div className="text-slate-300">
                          {new Date(selectedBackup.createdAt).toLocaleString()}
                        </div>
                        
                        <div className="text-slate-400">Size:</div>
                        <div className="text-slate-300">
                          {selectedBackup.size ? 
                            `${(selectedBackup.size / 1024).toFixed(2)} KB` : 
                            'N/A'}
                        </div>
                        
                        {selectedBackup.downloadUrl && (
                          <>
                            <div className="text-slate-400">Download:</div>
                            <div>
                              <a 
                                href={selectedBackup.downloadUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-amber-400 hover:underline text-sm"
                                onClick={(e) => e.stopPropagation()}
                              >
                                Download Backup
                              </a>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <button
                    onClick={handleRestore}
                    disabled={!selectedBackup || restoreLoading}
                    className="inline-flex items-center justify-center px-4 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-medium rounded-xl transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {restoreLoading ? (
                      <>
                        <ArrowPathIcon className="animate-spin -mr-1 ml-2 h-4 w-4 text-white" />
                        <span>Restoring...</span>
                      </>
                    ) : 'Restore Selected Backup'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}