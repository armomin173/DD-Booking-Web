import React, { createContext, useEffect, useState } from "react";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Restore session on refresh
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    const storedRole = sessionStorage.getItem("role");

    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setRole(storedRole);
      setIsAuthenticated(true);
    }
  }, []);

 

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        setRole,
        role,
        isAuthenticated,
        loading,
        error,
        setLoading,
        setError,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
