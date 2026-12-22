
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach CSRF token to state-changing requests.
api.interceptors.request.use((config) => {
  const csrfToken = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith('csrf_token='))
    ?.split('=')
    .slice(1)
    .join('=');

  const safeMethods = ['get', 'head', 'options'];

  if (csrfToken && !safeMethods.includes(config.method?.toLowerCase() ?? '')) {
    config.headers['X-CSRF-Token'] = decodeURIComponent(csrfToken);
  }

  return config;
});

export default api;
