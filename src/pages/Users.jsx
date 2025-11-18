import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { 
  fetchUsers, 
  fetchUser, 
  createUser, 
  updateUser, 
  deleteUser, 
  updateUserStatus 
} from '../api/admin';
import { 
  XMarkIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  TrashIcon,
  FaceFrownIcon,
  ArrowPathIcon,
  UserMinusIcon,
  UserPlusIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon, ExclamationCircleIcon, PauseCircleIcon } from '@heroicons/react/24/solid';

// Modal component for user form
function UserFormModal({ isOpen, onClose, user, onSubmit, isSubmitting }) {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'user',
    status: user?.status || 'active',
    phone: user?.phone || '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'user',
        status: user.status || 'active',
        phone: user.phone || '',
      });
    } else {
      setFormData({
        name: '',
        email: '',
        role: 'user',
        status: 'active',
        phone: '',
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
          &#8203;
        </span>

        <div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-slate-800 rounded-2xl border border-slate-700 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium leading-6 text-slate-100">
              {user ? 'Edit User' : 'Create New User'}
            </h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-300 focus:outline-none"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                required
                disabled={!!user}
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-300 mb-1">
                Phone (optional)
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-slate-300 mb-1">
                  Role
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  required
                >
                  <option value="user">User</option>
                  <option value="developer">Developer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-slate-300 mb-1">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  required
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                  <option value="banned">Banned</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-slate-100 bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors duration-200"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors duration-200 flex items-center"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <ArrowPathIcon className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" />
                    {user ? 'Updating...' : 'Creating...'}
                  </>
                ) : user ? 'Update User' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// Confirmation Dialog component
function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Delete', isDanger = true }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" onClick={onClose}>
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
          &#8203;
        </span>

        <div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-slate-800 rounded-2xl border border-slate-700 shadow-xl">
          <div className="sm:flex sm:items-start">
            <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-500/20 sm:mx-0 sm:h-10 sm:w-10">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-400" />
            </div>
            <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
              <h3 className="text-lg leading-6 font-medium text-slate-100" id="modal-title">
                {title}
              </h3>
              <div className="mt-2">
                <p className="text-sm text-slate-400">
                  {message}
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className={`w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 ${isDanger ? 'bg-red-600 hover:bg-red-700' : 'bg-sky-600 hover:bg-sky-700'} text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 ${isDanger ? 'focus:ring-red-500' : 'focus:ring-sky-500'} sm:ml-3 sm:w-auto sm:text-sm`}
              onClick={onConfirm}
            >
              {confirmText}
            </button>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-700 shadow-sm px-4 py-2 bg-slate-700 text-base font-medium text-slate-200 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 sm:mt-0 sm:w-auto sm:text-sm"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UsersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [userToUpdateStatus, setUserToUpdateStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      try {
        const data = await fetchUsers(token);
        if (!isMounted) return;
        setUsers(data || []);
      } catch (err) {
        if (isMounted) toast.error(err.message || 'Failed to load users');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    if (token) load();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.role]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q)),
    );
  }, [users, query]);

  const skeletonRows = Array.from({ length: 8 });

  // Load users
  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await fetchUsers(token);
      setUsers(data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadUsers();
  }, [token]);

  // Handle create/update user
  const handleSubmitUser = async (userData) => {
    try {
      setIsSubmitting(true);
      
      if (selectedUser) {
        // Update existing user
        const updatedUser = await updateUser(token, selectedUser.id, userData);
        setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
        toast.success('User updated successfully');
      } else {
        // Create new user (will generate a random password)
        const newUser = await createUser(token, {
          ...userData,
          sendEmail: true // Send welcome email with password
        });
        setUsers([newUser, ...users]);
        toast.success('User created successfully');
      }
      
      setIsFormOpen(false);
      setSelectedUser(null);
    } catch (error) {
      toast.error(error.message || 'Failed to save user');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete user
  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    
    try {
      setIsSubmitting(true);
      await deleteUser(token, userToDelete.id);
      setUsers(users.filter(u => u.id !== userToDelete.id));
      toast.success('User deleted successfully');
      setIsDeleteConfirmOpen(false);
      setUserToDelete(null);
    } catch (error) {
      toast.error(error.message || 'Failed to delete user');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle update user status
  const handleUpdateStatus = async (status) => {
    if (!userToUpdateStatus) return;
    
    try {
      setIsSubmitting(true);
      const updatedUser = await updateUserStatus(token, userToUpdateStatus.id, status);
      setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
      toast.success(`User ${status} successfully`);
      setIsStatusDialogOpen(false);
      setUserToUpdateStatus(null);
    } catch (error) {
      toast.error(error.message || `Failed to update user status to ${status}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open edit user form
  const handleEditUser = async (user) => {
    try {
      setLoading(true);
      const userData = await fetchUser(token, user.id);
      setSelectedUser(userData);
      setIsFormOpen(true);
    } catch (error) {
      toast.error(error.message || 'Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  // Open delete confirmation
  const confirmDelete = (user) => {
    setUserToDelete(user);
    setIsDeleteConfirmOpen(true);
  };

  // Open status update dialog
  const openStatusDialog = (user) => {
    setUserToUpdateStatus(user);
    setIsStatusDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-50">User Management</h1>
          <p className="text-base text-slate-400 max-w-2xl">
            Manage and monitor all registered users in your platform
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full">
          <div className="relative w-full sm:w-72">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-4 w-4 text-slate-500" />
            </div>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search users by name, email, or role..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors duration-200"
            />
          </div>
          <button
            onClick={() => {
              setSelectedUser(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center justify-center px-4 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-colors duration-200 whitespace-nowrap"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Add User
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">{users.length}</div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Total Users</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">
            {users.filter(u => u.role === 'admin').length}
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Admins</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">
            {users.filter(u => u.status === 'active').length}
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Active</div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
          <div className="text-2xl font-bold text-slate-50">
            {filtered.length}
          </div>
          <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">Filtered</div>
        </div>
      </div>

      {/* Table Container */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-900/80 border-b border-slate-800">
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="pl-6 pr-4 py-4 font-medium">User</th>
                <th className="px-4 py-4 font-medium">Email</th>
                <th className="px-4 py-4 font-medium">Role</th>
                <th className="px-4 py-4 font-medium">Status</th>
                <th className="px-4 py-4 font-medium">Joined Date</th>
                <th className="pl-4 pr-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                skeletonRows.map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="pl-6 pr-4 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800/70" />
                        <div className="space-y-2">
                          <div className="h-4 w-32 rounded bg-slate-800/70" />
                          <div className="h-3 w-24 rounded bg-slate-900/70" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-40 rounded bg-slate-900/70" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-6 w-20 rounded-full bg-slate-900/70" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-6 w-16 rounded-full bg-slate-900/70" />
                    </td>
                    <td className="px-4 py-4">
                      <div className="h-4 w-24 rounded bg-slate-900/70" />
                    </td>
                    <td className="pl-4 pr-6 py-4">
                      <div className="h-8 w-20 rounded bg-slate-900/70" />
                    </td>
                  </tr>
                ))
              ) : filtered.length > 0 ? (
                filtered.map((user) => (
                  <tr
                    key={user.id}
                    className="group hover:bg-slate-800/50 transition-colors duration-150"
                  >
                    <td className="pl-6 pr-4 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
                          <span className="text-xs font-medium text-slate-300">
                            {user.name?.charAt(0)?.toUpperCase() || 'U'}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-100">
                            {user.name || 'Unknown User'}
                          </span>
                          <span className="text-xs text-slate-500 font-mono">{user.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-slate-300">{user.email || '—'}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${user.role === 'admin'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-slate-700/50 text-slate-300 border border-slate-600/50'
                        }`}>
                        {user.role || 'user'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${user.status === 'active' ? 'bg-green-400' :
                            user.status === 'inactive' ? 'bg-red-400' :
                              'bg-slate-400'
                          }`} />
                        <span className="text-sm font-medium text-slate-300 capitalize">
                          {user.status || 'active'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-300">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                        </span>
                        <span className="text-xs text-slate-500">
                          {user.created_at ? new Date(user.created_at).toLocaleTimeString() : ''}
                        </span>
                      </div>
                    </td>
                    <td className="pl-4 pr-6 py-4">
                      <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button 
                          onClick={() => handleEditUser(user)}
                          className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 transition-colors duration-150"
                          title="Edit user"
                        >
                          <PencilIcon className="w-4 h-4 text-slate-400" />
                        </button>
                        <button 
                          onClick={() => openStatusDialog(user)}
                          className={`p-1.5 rounded-lg border ${
                            user.status === 'active' 
                              ? 'border-yellow-600 bg-yellow-900/30 hover:bg-yellow-900/50' 
                              : 'border-green-600 bg-green-900/30 hover:bg-green-900/50'
                          } transition-colors duration-150`}
                          title={user.status === 'active' ? 'Suspend user' : 'Activate user'}
                        >
                          {user.status === 'active' ? (
                            <PauseCircleIcon className="w-4 h-4 text-yellow-400" />
                          ) : (
                            <CheckCircleIcon className="w-4 h-4 text-green-400" />
                          )}
                        </button>
                        <button 
                          onClick={() => confirmDelete(user)}
                          className="p-1.5 rounded-lg border border-red-600 bg-red-900/30 hover:bg-red-900/50 transition-colors duration-150"
                          title="Delete user"
                        >
                          <TrashIcon className="w-4 h-4 text-red-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
                        <FaceFrownIcon className="w-6 h-6 text-slate-500" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-base font-medium text-slate-300">No users found</p>
                        <p className="text-sm text-slate-500 max-w-sm">
                          {query ? 'Try adjusting your search terms' : 'No users have been registered yet'}
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Form Modal */}
      <UserFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedUser(null);
        }}
        user={selectedUser}
        onSubmit={handleSubmitUser}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => {
          setIsDeleteConfirmOpen(false);
          setUserToDelete(null);
        }}
        onConfirm={handleDeleteUser}
        title="Delete User"
        message={`Are you sure you want to delete ${userToDelete?.name || 'this user'}? This action cannot be undone.`}
        confirmText={isSubmitting ? 'Deleting...' : 'Delete'}
        isDanger={true}
      />

      {/* Status Update Dialog */}
      <ConfirmDialog
        isOpen={isStatusDialogOpen}
        onClose={() => {
          setIsStatusDialogOpen(false);
          setUserToUpdateStatus(null);
        }}
        onConfirm={() => handleUpdateStatus(userToUpdateStatus?.status === 'active' ? 'suspended' : 'active')}
        title={userToUpdateStatus?.status === 'active' ? 'Suspend User' : 'Activate User'}
        message={`Are you sure you want to ${userToUpdateStatus?.status === 'active' ? 'suspend' : 'activate'} ${userToUpdateStatus?.name || 'this user'}?`}
        confirmText={isSubmitting ? 'Updating...' : userToUpdateStatus?.status === 'active' ? 'Suspend' : 'Activate'}
        isDanger={userToUpdateStatus?.status === 'active'}
      />
    </div>
  );
}

