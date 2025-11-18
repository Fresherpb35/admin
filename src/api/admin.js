import { apiRequest } from './client';

// User Management
export const fetchUser = (token, userId) =>
  apiRequest(`/api/admin/users/${userId}`, { token }).then((res) => res.data);

export const createUser = (token, userData) =>
  apiRequest('/api/admin/users', {
    method: 'POST',
    token,
    body: userData,
  }).then((res) => res.data);

export const updateUser = (token, userId, userData) =>
  apiRequest(`/api/admin/users/${userId}`, {
    method: 'PUT',
    token,
    body: userData,
  }).then((res) => res.data);

export const deleteUser = (token, userId) =>
  apiRequest(`/api/admin/users/${userId}`, {
    method: 'DELETE',
    token,
  }).then((res) => res.data);

export const updateUserStatus = (token, userId, status) =>
  apiRequest(`/api/admin/users/${userId}/status`, {
    method: 'PUT',
    token,
    body: { status },
  }).then((res) => res.data);


export const fetchAnalytics = (token) =>
  apiRequest('/api/admin/analytics', { token }).then((res) => res.data);

export const fetchActivities = (token) =>
  apiRequest('/api/admin/activities', { token }).then((res) => res.data);

export const fetchUsers = (token) =>
  apiRequest('/api/admin/users', { token }).then((res) => res.data);

export const fetchApps = (token) =>
  apiRequest('/api/admin/apps', { token }).then((res) => res.data);

export const fetchPendingApps = (token) =>
  apiRequest('/api/admin/apps/pending', { token }).then((res) => res.data);

export const updateAppStatus = (token, appId, payload) =>
  apiRequest(`/api/admin/apps/${appId}/status`, {
    method: 'PUT',
    token,
    body: payload,
  }).then((res) => res.data);

export const fetchCategories = (token) =>
  apiRequest('/api/admin/categories', { token }).then((res) => res.data);

export const createCategory = (token, payload) =>
  apiRequest('/api/admin/categories', {
    method: 'POST',
    token,
    body: payload,
  }).then((res) => res.data);

export const updateCategory = (token, id, payload) =>
  apiRequest(`/api/admin/categories/${id}`, {
    method: 'PUT',
    token,
    body: payload,
  }).then((res) => res.data);

export const deleteCategory = (token, id) =>
  apiRequest(`/api/admin/categories/${id}`, {
    method: 'DELETE',
    token,
  }).then((res) => res.data);

export const fetchFlaggedReviews = (token) =>
  apiRequest('/api/admin/reviews/flagged', { token }).then((res) => res.data);

export const deleteReview = (token, id, reason) =>
  apiRequest(`/api/admin/reviews/${id}`, {
    method: 'DELETE',
    token,
    body: { reason },
  }).then((res) => res.data);

export const updateSettings = (token, payload) =>
  apiRequest('/api/admin/settings', {
    method: 'PUT',
    token,
    body: payload,
  }).then((res) => res.data);

export const createBackup = async (token) => {
  const response = await apiRequest('/api/admin/backup', {
    method: 'POST',
    token,
  });
  return response?.data || response; // Handle both response formats
};

export const restoreBackup = async (token, backupId) => {
  const response = await apiRequest('/api/admin/restore', {
    method: 'POST',
    token,
    body: { backupId }
  });
  return response?.data || response; // Handle both response formats
};

export const listBackups = async (token) => {
  try {
    const { data: files } = await apiRequest('/api/admin/backups', {
      method: 'GET',
      token,
    });
    return files || [];
  } catch (error) {
    console.error('Error listing backups:', error);
    return [];
  }
};

export const fetchNotificationStats = (token) =>
  apiRequest('/api/notifications/stats', { token }).then((res) => res.data);

export const fetchNotifications = (token) =>
  apiRequest('/api/admin/notifications', { token }).then((res) => res.data);

export const sendPushNotification = (token, payload) =>
  apiRequest('/api/notifications/push', {
    method: 'POST',
    token,
    body: payload,
  }).then((res) => res.data);
