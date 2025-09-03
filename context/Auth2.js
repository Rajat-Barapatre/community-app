import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuthState] = useState({ user: null });

  const setAuth = (authUser) => {
    setAuthState({ user: authUser });
  };

  const setUserData = (userData) => {
    setAuthState((prev) => ({ user: { ...userData, email: prev.user?.email } }));
  };

  return (
    <AuthContext.Provider value={{ auth, setAuth, setUserData }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);