import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adminService, authService } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await authService.current();
      const account = response?.user || null;
      setUser(account);
      return account;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const signIn = useCallback(async (credentials, administrator = false) => {
    const response = administrator
      ? await adminService.login(credentials)
      : await authService.login(credentials);
    let confirmed;
    try { confirmed = await authService.current(); }
    catch (cause) {
      const error = new Error(cause?.status === 401
        ? 'Your credentials were accepted, but the browser could not confirm the session. Check the API origin and cookie settings.'
        : cause?.message || 'Sign-in could not be confirmed. Please check your connection and try again.');
      error.code = 'SESSION_CONFIRMATION_FAILED';
      error.status = cause?.status;
      error.cause = cause;
      throw error;
    }
    const account = confirmed?.user || response?.user || null;
    if (!account) {
      const error = new Error('The login response did not include account details. Check that the frontend and API versions match.');
      error.code = 'INVALID_AUTH_RESPONSE';
      throw error;
    }
    if (administrator && String(account.role).toLowerCase() !== 'admin') {
      setUser(null);
      throw new Error('This account does not have administrator access.');
    }
    setUser(account);
    setLoading(false);
    return account;
  }, []);

  const signOut = useCallback(async () => {
    try { await authService.logout(); }
    catch { /* Clear the local view even if the session has already expired. */ }
    finally { setUser(null); setLoading(false); }
  }, []);

  const value = useMemo(() => ({ user, loading, refresh, signIn, signOut }), [user, loading, refresh, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
