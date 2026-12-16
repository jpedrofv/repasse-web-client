import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import { Api, createApi, publicApi, User } from './api';

const STORAGE_KEY = 'repasse.session';

interface Session {
  token: string;
  user: User;
}

interface SessionContextValue {
  session: Session | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function readStoredSession(): Session | null {
  const stored = sessionStorage.getItem(STORAGE_KEY);
  return stored ? (JSON.parse(stored) as Session) : null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(readStoredSession);

  const save = useCallback((next: Session | null) => {
    if (next) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    else sessionStorage.removeItem(STORAGE_KEY);
    setSession(next);
  }, []);

  const logout = useCallback(() => save(null), [save]);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      login: async (email, password) => {
        const { accessToken, user } = await publicApi.login(email, password);
        save({ token: accessToken, user });
      },
      logout,
      setUser: (user) => session && save({ ...session, user }),
    }),
    [session, save, logout],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession precisa estar dentro de SessionProvider');
  return value;
}

/** Para telas atrás do login, onde a sessão sempre existe. */
export function useAuthenticated(): { user: User; api: Api; setUser: (user: User) => void } {
  const { session, logout, setUser } = useSession();
  if (!session) throw new Error('Tela disponível apenas para usuários logados');
  const api = useMemo(() => createApi(session.token, logout), [session.token, logout]);
  return { user: session.user, api, setUser };
}
