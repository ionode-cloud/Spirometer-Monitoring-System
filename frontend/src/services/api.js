import axios from 'axios';
import { getApiBaseUrl } from '../utils/network';

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('spirometer_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthEndpoint) {
      try {
        localStorage.removeItem('spirometer_token');
        localStorage.removeItem('spirometer_user');
      } catch {
        // Ignore storage access restrictions
      }
      window.dispatchEvent(new Event('spirometer:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
