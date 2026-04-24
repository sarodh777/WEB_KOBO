import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
const TOKEN_KEY = 'shopnow:token';
const USER_KEY  = 'shopnow:user';

// ─── helpers ────────────────────────────────────────────────────────────────
const safeRead  = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
  catch { return fallback; }
};
const safeWrite = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};
const safeRemove = (key) => {
  try { localStorage.removeItem(key); } catch {}
};

export const AuthContext = createContext({
  currentUser: null,
  token: null,
  loading: false,
  register:   async () => ({ ok: false }),
  verifyOtp:  async () => ({ ok: false }),
  resendOtp:  async () => ({ ok: false }),
  login:      async () => ({ ok: false }),
  googleAuth: async () => ({ ok: false }),
  logout:     () => {},
});

const AuthProvider = ({ children }) => {
  const [token,       setToken]       = useState(() => safeRead(TOKEN_KEY, null));
  const [currentUser, setCurrentUser] = useState(() => safeRead(USER_KEY, null));
  const [loading,     setLoading]     = useState(false);

  // Persist token + user whenever they change
  useEffect(() => { token ? safeWrite(TOKEN_KEY, token) : safeRemove(TOKEN_KEY); }, [token]);
  useEffect(() => { currentUser ? safeWrite(USER_KEY, currentUser) : safeRemove(USER_KEY); }, [currentUser]);

  // ─── API helper ─────────────────────────────────────────────────────────
  const apiPost = useCallback(async (path, body, authToken) => {
    const res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      body: JSON.stringify(body),
    });
    // Some error responses (CORS proxies, Spring Security defaults, etc.) can be empty/non-JSON.
    // Avoid throwing here so callers can show a useful message instead of "Network error".
    let data = null;
    try {
      data = await res.json();
    } catch {
      try {
        const text = await res.text();
        data = text ? { message: text } : {};
      } catch {
        data = {};
      }
    }
    return { ok: res.ok, data };
  }, []);

  // ─── REGISTER (sends OTP) ───────────────────────────────────────────────
  const register = useCallback(async ({ name, email, password }) => {
    setLoading(true);
    try {
      const { ok, data } = await apiPost('/api/auth/register', { name, email, password });
      if (ok) return { ok: true, message: data.message, email: data.email };
      return { ok: false, message: data.message || 'Registration failed.' };
    } catch {
      return { ok: false, message: 'Network error. Is the backend running?' };
    } finally {
      setLoading(false);
    }
  }, [apiPost]);

  // ─── VERIFY OTP ─────────────────────────────────────────────────────────
  const verifyOtp = useCallback(async ({ email, otp }) => {
    setLoading(true);
    try {
      const { ok, data } = await apiPost('/api/auth/verify-otp', { email, otp });
      if (ok && data.token) {
        setToken(data.token);
        setCurrentUser({ name: data.name, email: data.email, role: data.role });
        return { ok: true, message: data.message };
      }
      return { ok: false, message: data.message || 'OTP verification failed.' };
    } catch {
      return { ok: false, message: 'Network error. Is the backend running?' };
    } finally {
      setLoading(false);
    }
  }, [apiPost]);

  // ─── RESEND OTP ─────────────────────────────────────────────────────────
  const resendOtp = useCallback(async (email) => {
    setLoading(true);
    try {
      const { ok, data } = await apiPost('/api/auth/resend-otp', { email });
      return { ok, message: data.message };
    } catch {
      return { ok: false, message: 'Network error. Is the backend running?' };
    } finally {
      setLoading(false);
    }
  }, [apiPost]);

  // ─── LOGIN ──────────────────────────────────────────────────────────────
  const login = useCallback(async ({ email, password }) => {
    setLoading(true);
    try {
      const { ok, data } = await apiPost('/api/auth/login', { email, password });
      if (ok && data.token) {
        setToken(data.token);
        setCurrentUser({ name: data.name, email: data.email, role: data.role });
        return { ok: true, message: data.message };
      }
      return { ok: false, message: data.message || 'Login failed.' };
    } catch {
      return { ok: false, message: 'Network error. Is the backend running?' };
    } finally {
      setLoading(false);
    }
  }, [apiPost]);

  // ─── GOOGLE AUTH ────────────────────────────────────────────────────────
  const googleAuth = useCallback(async (credential) => {
    setLoading(true);
    try {
      const { ok, data } = await apiPost('/api/auth/google', { credential });
      if (ok && data.token) {
        setToken(data.token);
        setCurrentUser({ name: data.name, email: data.email, role: data.role });
        return { ok: true, message: data.message };
      }
      return { ok: false, message: data.message || 'Google sign-in failed.' };
    } catch {
      return { ok: false, message: 'Network error. Is the backend running?' };
    } finally {
      setLoading(false);
    }
  }, [apiPost]);

  // ─── LOGOUT ─────────────────────────────────────────────────────────────
  const logout = useCallback(() => {
    setToken(null);
    setCurrentUser(null);
  }, []);

  const value = useMemo(() => ({
    currentUser,
    token,
    loading,
    register,
    verifyOtp,
    resendOtp,
    login,
    googleAuth,
    logout,
  }), [currentUser, token, loading, register, verifyOtp, resendOtp, login, googleAuth, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
