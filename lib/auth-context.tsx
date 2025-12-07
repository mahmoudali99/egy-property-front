"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { baseURLExecute } from "services/API";

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean | undefined>;
  logout: () => void;
  setAuthToken: (token: string) => void;
}

baseURLExecute();

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const authStatus = localStorage.getItem("isAuthenticated");
    const storedToken = localStorage.getItem("authToken");
    if (authStatus === "true" && storedToken) {
      setIsAuthenticated(true);
      setToken(storedToken);
      // Set default authorization header for axios
      axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    setIsLoading(false);
  }, []);

  const setAuthToken = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem("authToken", newToken);
    localStorage.setItem("isAuthenticated", "true");
    setIsAuthenticated(true);
    // Set default authorization header for axios
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const login = async (username: string, password: string) => {
    try {
      if (username && password) {
        const response = await axios.post('/users/login', { username, password });
        const { token: loginToken } = response.data;
        if (loginToken) {
          setAuthToken(loginToken);
          return true;
        }
      }
    } catch {
      return false;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setToken(null);
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("authToken");
    delete axios.defaults.headers.common['Authorization'];
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, token, login, logout, setAuthToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
