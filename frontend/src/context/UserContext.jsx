import React, { createContext, useEffect, useState } from "react";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    const storedRole = sessionStorage.getItem("role");

    if (storedUser && storedRole) {
      setUser(JSON.parse(storedUser));
      setRole(storedRole);
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (user) {
      sessionStorage.setItem("user", JSON.stringify(user));
      setIsAuthenticated(true);
    } else {
      sessionStorage.removeItem("user");
      setIsAuthenticated(false);
    }
  }, [user]);


  useEffect(() => {
    if (role) {
      sessionStorage.setItem("role", role);
    } else {
      sessionStorage.removeItem("role");
    }
  }, [role]);

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        role,
        setRole,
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
