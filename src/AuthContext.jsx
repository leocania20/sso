import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as fb from './facebook.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fb.getLoginStatus();
        if (!active) return;
        if (response.status === 'connected') {
          const profile = await fb.getProfile();
          if (!active) return;
          setAccessToken(response.authResponse.accessToken);
          setUser(profile);
          setStatus('authenticated');
        } else {
          setStatus('unauthenticated');
        }
      } catch (err) {
        if (!active) return;
        setError(err.message);
        setStatus('unauthenticated');
      }
    })();
    return () => { active = false; };
  }, []);

  const login = useCallback(async () => {
    setError(null);
    try {
      const authResponse = await fb.login();
      const profile = await fb.getProfile();
      setAccessToken(authResponse.accessToken);
      setUser(profile);
      setStatus('authenticated');
      return true;
    } catch (err) {
      setError(err.message);
      setStatus('unauthenticated');
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fb.logout();
    } finally {
      setUser(null);
      setAccessToken(null);
      setStatus('unauthenticated');
    }
  }, []);

  const value = useMemo(
    () => ({ user, accessToken, status, error, login, logout }),
    [user, accessToken, status, error, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth tem de ser usado dentro de <AuthProvider>.');
  return ctx;
}
