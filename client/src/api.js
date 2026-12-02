import axios from "axios";

// Use the same host that served the frontend, but connect to the API port.
// This supports localhost on the laptop and the laptop's LAN IP on mobile.
const host = typeof window !== "undefined" ? window.location.hostname : "localhost";
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `${window.location.protocol}//${host}:5000/api`,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tm_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
