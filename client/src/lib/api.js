import axios from "axios";
import { getToken, clearAuth } from "./storage";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.url?.includes("/auth/login");

    if (error.response?.status === 401 && !isLoginRequest) {
      clearAuth();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

// ambil pesan error ke user
export function getErrorMessage(error) {
  if (error.response?.status === 429) {
    return "Terlalu banyak percobaan, coba lagi sebentar.";
  }

  return (
    error.response?.data?.message ??
    error.response?.data?.errors?.[
      Object.keys(error.response.data.errors ?? {})[0]
    ]?.[0] ??
    "Terjadi kesalahan. Silakan coba lagi."
  );
}

export function getFieldErrors(error) {
  return error.response?.data?.errors ?? null;
}
