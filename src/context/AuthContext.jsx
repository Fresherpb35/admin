import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getApiUrl } from '../api/client';

const AuthContext = createContext(null);

function getTokenExpiry(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (!payload.exp) return null;
    return payload.exp * 1000; // convert seconds to ms
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('adminUser');
    return stored ? JSON.parse(stored) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('adminToken'));
  const [loading, setLoading] = useState(false);
  const logoutTimerRef = useRef(null);

  const clearLogoutTimer = () => {
    if (logoutTimerRef.current) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
  };

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const response = await fetch(getApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        const message = data?.message || 'Login failed';
        throw new Error(message);
      }

      const accessToken = data.session?.access_token;
      if (!accessToken) {
        throw new Error('No access token returned from server');
      }

      if (data.user?.role !== 'admin') {
        throw new Error('You are not authorized to access the admin dashboard');
      }

      setUser(data.user);
      setToken(accessToken);
      localStorage.setItem('adminUser', JSON.stringify(data.user));
      localStorage.setItem('adminToken', accessToken);

      return data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const currentToken = token;
    clearLogoutTimer();
    setUser(null);
    setToken(null);
    localStorage.removeItem('adminUser');
    localStorage.removeItem('adminToken');

    if (currentToken) {
      try {
        await fetch(getApiUrl('/api/auth/logout'), {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        });
      } catch {
        // ignore logout errors
      }
    }
  }, [token]);

  // Set up automatic logout when the token expires
  useEffect(() => {
    clearLogoutTimer();

    if (!token) {
      return undefined;
    }

    const expiry = getTokenExpiry(token);

    // If the token is already expired, logout immediately
    if (!expiry || expiry <= Date.now()) {
      logout();
      return undefined;
    }

    // Add a small buffer (e.g. 5 seconds) before actual expiry
    const bufferMs = 5000;
    const timeoutMs = Math.max(expiry - Date.now() - bufferMs, 0);

    logoutTimerRef.current = setTimeout(() => {
      logout();
    }, timeoutMs);

    return () => {
      clearLogoutTimer();
    };
  }, [token, logout]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      logout,
      isAuthenticated: Boolean(user && token),
    }),
    [user, token, loading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
