import axios from 'axios';

const rawEnvBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const isVercelHost = typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app');
const API_BASE_URL = rawEnvBase || (isVercelHost ? 'https://zaikafoodapp-backend.onrender.com' : 'http://localhost:8082');

// In-memory + sessionStorage fallback access token
let inMemoryAccessToken = typeof window !== 'undefined' ? sessionStorage.getItem('zaika_at') : null;

export function setAccessToken(token) {
  inMemoryAccessToken = token || null;
  try {
    if (token) sessionStorage.setItem('zaika_at', token);
    else sessionStorage.removeItem('zaika_at');
  } catch {
    // ignore storage errors
  }
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  if (inMemoryAccessToken) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes('/api/auth/refresh') &&
      !originalRequest?.url?.includes('/api/auth/login') &&
      !originalRequest?.url?.includes('/api/auth/v2/login')
    ) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(
          `${API_BASE_URL}/api/auth/refresh`,
          {},
          { withCredentials: true }
        );
        const newToken = res.data?.data?.accessToken;
        if (newToken) {
          setAccessToken(newToken);
          processQueue(null, newToken);
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        const hadToken = Boolean(inMemoryAccessToken);
        setAccessToken(null);
        processQueue(refreshError, null);
        if (hadToken) {
          window.dispatchEvent(new CustomEvent('zaika:session-expired'));
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const serverMsg = error.response?.data?.message || error.message || 'Request failed';
    error.customMessage = serverMsg;
    return Promise.reject(error);
  }
);

export default api;
