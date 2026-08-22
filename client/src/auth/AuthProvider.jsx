import { useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import { getSession, loginUser, logoutUser, registerRescuer } from "./demoAuth";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession());

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login(email, password) {
        const session = loginUser(email, password);
        setUser(session);
        return session;
      },
      registerRescuer(account) {
        const session = registerRescuer(account);
        setUser(session);
        return session;
      },
      logout() {
        logoutUser();
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
