import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const response = await api.get('/api/auth/me');
      if (response.data && response.data.success) {
        setUser(response.data.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const refreshRes = await api.post('/api/auth/refresh');
        const token = refreshRes.data?.data?.accessToken;
        const summary = refreshRes.data?.data?.user;
        if (token) setAccessToken(token);
        if (summary) {
          setUser(summary);
          setLoading(false);
          return;
        }
      } catch {
        // Fall back to /api/auth/me (e.g. legacy cookie session)
      }
      await fetchCurrentUser();
    };
    bootstrap();

    const onExpired = () => {
      setAccessToken(null);
      setUser(null);
    };
    window.addEventListener('zaika:session-expired', onExpired);
    return () => window.removeEventListener('zaika:session-expired', onExpired);
  }, [fetchCurrentUser]);

  const completeSession = async (authData) => {
    if (authData?.accessToken) {
      setAccessToken(authData.accessToken);
    }
    if (authData?.user) {
      setUser(authData.user);
    }
    try {
      await api.post('/api/cart/merge');
    } catch {
      // Guest cart merge is best-effort
    }
  };

  // Legacy login compatibility + V2 MFA-aware login
  const login = async (credentials) => {
    const response = await api.post('/api/auth/v2/login', credentials);
    const data = response.data?.data;
    if (data && !data.mfaRequired) {
      await completeSession(data);
    }
    return response.data;
  };

  const googleLogin = async (credential) => {
    const response = await api.post('/api/auth/google', { credential });
    const data = response.data?.data;
    if (data && !data.mfaRequired) {
      await completeSession(data);
    }
    return response.data;
  };

  const verify2fa = async ({ mfaToken, code, trustDevice }) => {
    const response = await api.post('/api/auth/2fa/verify', { mfaToken, code, trustDevice });
    const data = response.data?.data;
    if (data?.accessToken) {
      await completeSession(data);
    }
    return response.data;
  };

  const registerV2 = async (payload) => {
    const response = await api.post('/api/auth/register', payload);
    return response.data;
  };

  const verifyRegistrationOtp = async ({ email, code }) => {
    const response = await api.post('/api/auth/verify-otp', { email, code });
    const data = response.data?.data;
    if (data?.accessToken) {
      await completeSession(data);
    }
    return response.data;
  };

  const signup = async (data) => {
    const response = await api.post('/api/auth/signup', data);
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch {
      // Continue even if network error
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        login,
        googleLogin,
        verify2fa,
        registerV2,
        verifyRegistrationOtp,
        signup,
        logout,
        refreshUser: fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
