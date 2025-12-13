 export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";
 export async function api(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers: { ...headers, ...(options.headers as any) } });
  const data = await res.json().catch(() => ({} as any));
  if (!res.ok) throw new Error(data?.message || "Request failed");
  return data;
 }