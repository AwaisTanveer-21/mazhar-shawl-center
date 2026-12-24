
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { apiRequest } from "../lib/api";

const AdminContext = createContext(null);

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAdmin() {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiRequest("/auth/me");

        const profile =
          response?.admin ||
          response?.data?.admin ||
          response?.data ||
          response;

        setAdmin(profile);
      } catch (error) {
        localStorage.removeItem("adminToken");
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    }

    checkAdmin();
  }, []);

  async function login(email, password) {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const token =
      response?.token ||
      response?.data?.token ||
      response?.data?.accessToken;

    if (!token) {
      throw new Error("Login response mein JWT token nahi mila.");
    }

    localStorage.setItem("adminToken", token);

    try {
      const profileResponse = await apiRequest("/auth/me");

      const profile =
        profileResponse?.admin ||
        profileResponse?.data?.admin ||
        profileResponse?.data ||
        profileResponse;

      setAdmin(profile);
      return profile;
    } catch (error) {
      localStorage.removeItem("adminToken");
      setAdmin(null);
      throw error;
    }
  }

  function logout() {
    localStorage.removeItem("adminToken");
    setAdmin(null);
  }

  return (
    <AdminContext.Provider
      value={{
        admin,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error("useAdmin must be used inside AdminProvider.");
  }

  return context;
}
