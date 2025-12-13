 import React, { createContext, useContext, useEffect, useState } from "react";
 import { api } from "../lib/api";
 type Ctx = { isAuthed: boolean; login: (e: string, p: string) => Promise<void>; logout: () => void };
 const AuthContext = createContext<Ctx | null>(null);
 export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthed, setIsAuthed] = useState(false);
  useEffect(() => {
    setIsAuthed(Boolean(localStorage.getItem("token")));
  }, []);
  async function login(email: string, password: string) {
    const { token } = await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    localStorage.setItem("token", token);
    setIsAuthed(true);
  }
  function logout() {
    localStorage.removeItem("token");
    setIsAuthed(false);
  }
  return <AuthContext.Provider value={{ isAuthed, login, logout }}>{children}</AuthContext.Provider>;
 }
 export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
 }