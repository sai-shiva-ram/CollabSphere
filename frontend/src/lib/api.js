import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// ✅ Read token from localStorage
export function getToken() {
  return localStorage.getItem("token");
}

// ✅ Save token
export function setToken(t) {
  localStorage.setItem("token", t);
}

// ✅ Clear token
export function clearToken() {
  localStorage.removeItem("token");
}

// ✅ Axios instance
const api = axios.create({ 
  baseURL: API_BASE // API_BASE already includes host (e.g. http://localhost:5000)
});

// ✅ Automatically attach token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api; 
