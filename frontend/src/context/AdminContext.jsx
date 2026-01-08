import React, { createContext, useEffect, useState } from "react";

export const AdminContext = createContext();

const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [role, setRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Restore session on refresh
  useEffect(() => {
    const storedUser = sessionStorage.getItem("user");
    const storedRole = sessionStorage.getItem("role");

    if (storedUser) {
      setAdmin(JSON.parse(storedUser));
      setRole(storedRole);
      setIsAuthenticated(true);
    }
  }, []);

  
  return (
    <AdminContext.Provider
      value={{
        admin,
        setAdmin,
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
    </AdminContext.Provider>
  );
};

export default AdminProvider;
