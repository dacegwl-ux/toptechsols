import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, setCsrfToken, setUnauthenticatedHandler } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Holds the signed-in user, their permissions and the CSRF token (kept in memory only).
export function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', user: null, permissions: [], session: null });
  const lastActivity = useRef(Date.now());

  const apply = useCallback((info) => {
    setCsrfToken(info.csrfToken);
    setState({ status: 'in', user: info.user, permissions: info.permissions, session: info.session });
  }, []);

  const clear = useCallback(() => {
    setCsrfToken('');
    setState({ status: 'out', user: null, permissions: [], session: null });
  }, []);

  useEffect(() => {
    setUnauthenticatedHandler(clear);
    api
      .get('/auth/me')
      .then(apply)
      .catch(() => clear());
  }, [apply, clear]);

  // While the tab is in use, rotate the session token periodically (server enforces idle + absolute timeouts).
  useEffect(() => {
    if (state.status !== 'in') return undefined;
    const mark = () => {
      lastActivity.current = Date.now();
    };
    window.addEventListener('pointerdown', mark);
    window.addEventListener('keydown', mark);
    const everyMs = Math.max(1, state.session?.refreshAfterMinutes ?? 15) * 60_000;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - lastActivity.current < everyMs) {
        api
          .post('/auth/refresh')
          .then(apply)
          .catch(() => {});
      }
    }, everyMs);
    return () => {
      window.removeEventListener('pointerdown', mark);
      window.removeEventListener('keydown', mark);
      clearInterval(timer);
    };
  }, [state.status, state.session?.refreshAfterMinutes, apply]);

  const value = useMemo(
    () => ({
      ...state,
      can: (permission) => state.permissions.includes(permission),
      login: async (email, password) => apply(await api.post('/auth/login', { email, password })),
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } finally {
          clear();
        }
      },
      applySession: apply,
    }),
    [state, apply, clear],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
