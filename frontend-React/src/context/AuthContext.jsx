import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { request } from '../api/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('savia_token'));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('savia_user')); } catch { return null; } });
  const [loading, setLoading] = useState(Boolean(token && user));
  useEffect(() => {
    let active = true;
    async function validate() {
      if (!token || !user?.id) { setLoading(false); return; }
      try { const fresh = await request(`/users/${user.id}`); if (active) { const normalized = { ...fresh, id: fresh.id || fresh._id?.toString() || user.id }; setUser(normalized); localStorage.setItem('savia_user', JSON.stringify(normalized)); } }
      catch { if (active) logout(); }
      finally { if (active) setLoading(false); }
    }
    validate(); return () => { active = false; };
  }, []);
  function login(data) { localStorage.setItem('savia_token', data.token); localStorage.setItem('savia_user', JSON.stringify(data.user)); setToken(data.token); setUser(data.user); }
  function logout() { localStorage.removeItem('savia_token'); localStorage.removeItem('savia_user'); setToken(null); setUser(null); }
  const value = useMemo(() => ({ token, user, loading, login, logout, isAdmin: user?.role === 'admin' }), [token,user,loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
