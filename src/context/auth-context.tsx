"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

interface User {
  userId: string;
  username: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (userData: User, token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const defaultAuthContext: AuthContextType = {
  user: null,
  loading: false,
  login: () => { },
  logout: () => { },
  isAuthenticated: false,
};

const AuthContext = createContext<AuthContextType>(defaultAuthContext);

function getInitialUserFromCookie(): User | null {
  if (typeof window === "undefined") {
    return null;
  }

  const savedUser = Cookies.get("user");
  const token = Cookies.get("token");

  if (!savedUser || !token) {
    return null;
  }

  try {
    return JSON.parse(savedUser) as User;
  } catch (error) {
    console.error("Failed to parse user cookie", error);
    Cookies.remove("user");
    Cookies.remove("token");
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(getInitialUserFromCookie);
  const router = useRouter();

  const logout = useCallback(() => {
    setUser(null);
    Cookies.remove("user");
    Cookies.remove("token");
    router.push("/login");
  }, [router]);

  const login = (userData: User, token: string) => {
    setUser(userData);
    Cookies.set("user", JSON.stringify(userData), { expires: 1 });
    Cookies.set("token", token, { expires: 1 });
    router.push("/dashboard");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading: false,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
