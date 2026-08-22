import { useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import { clearAuthSession, getAuthSession, loginWithDatabase, registerWithDatabase } from "./authApi";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getAuthSession());

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      async login(email, password) {
        const session = await loginWithDatabase(email, password);
        setUser(session);
        return session;
      },
      async register(account) {
        const session = await registerWithDatabase(account);
        setUser(session);
        return session;
      },
      logout() {
        clearAuthSession();
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
