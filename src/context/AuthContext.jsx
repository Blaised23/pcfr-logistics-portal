import React, { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

const DEMO_USERS = {
  user: {
    username: "user",
    password: "user",
    role: "basic",
    label: "Basic User",
  },
  logistics: {
    username: "logistics",
    password: "logistics",
    role: "logistics",
    label: "Logistics",
  },
  admin: {
    username: "admin",
    password: "admin",
    role: "admin",
    label: "Admin",
  },
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  const login = (username, password) => {
    const normalizedUsername = (username || "").trim().toLowerCase();
    const user = DEMO_USERS[normalizedUsername];

    if (!user || user.password !== password) {
      return { success: false, message: "Invalid username or password." };
    }

    setCurrentUser({
      username: user.username,
      role: user.role,
      label: user.label,
    });

    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const hasRoleAccess = (requiredRoles = []) => {
    if (!requiredRoles.length) return true;
    if (!currentUser) return false;
    return requiredRoles.includes(currentUser.role);
  };

  const value = useMemo(
    () => ({
      currentUser,
      isLoggedIn: !!currentUser,
      login,
      logout,
      hasRoleAccess,
    }),
    [currentUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}