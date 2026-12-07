import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fetchUserProfile, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

const TOKEN_KEY = 'spirometer_token';
const USER_KEY = 'spirometer_user';
const TAB_KEY = 'spirometer_active_tab';

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage restrictions in private browsing
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage restrictions in private browsing
  }
}

function readStoredUser() {
  try {
    const cached = readStorage(USER_KEY);
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => readStorage(TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  // Only block rendering if a token exists without a cached user object
  const [loading, setLoading] = useState(() => {
    const hasToken = Boolean(readStorage(TOKEN_KEY));
    const hasUser = Boolean(readStoredUser());
    return hasToken && !hasUser;
  });

  const persistSession = useCallback((nextToken, nextUser) => {
    writeStorage(TOKEN_KEY, nextToken);
    writeStorage(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    removeStorage(TOKEN_KEY);
    removeStorage(USER_KEY);
    removeStorage(TAB_KEY);
    if (window.location.pathname !== '/' || window.location.hash) {
      window.history.replaceState(null, '', '/');
    }
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('spirometer:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('spirometer:unauthorized', handleUnauthorized);
  }, [logout]);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }

      try {
        const data = await fetchUserProfile();
        if (active && data?.user) {
          setUser(data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        }
      } catch (error) {
        // Keep session persisted across refreshes unless the server explicitly rejects the token (401)
        if (active && error?.response?.status === 401) {
          logout();
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = async (email, password) => {
    const data = await loginUser({ email, password });
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await registerUser({ name, email, password });
    persistSession(data.token, data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
