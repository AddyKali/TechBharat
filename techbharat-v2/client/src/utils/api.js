import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
});

// Attach JWT token to every request — prefer user token on public pages, admin token in admin area
api.interceptors.request.use((config) => {
  const isAdminRoute = config.url?.startsWith('/auth') || config.url?.startsWith('/sections') ||
    config.url?.startsWith('/leads') || config.url?.startsWith('/enrollments') ||
    config.url?.startsWith('/stats') || config.url?.startsWith('/testimonials');
  const adminToken = localStorage.getItem('tb_admin_token');
  const userToken = localStorage.getItem('tb_user_token');

  // For user-specific endpoints, always use user token
  if (config.url?.startsWith('/users/')) {
    if (userToken) config.headers.Authorization = `Bearer ${userToken}`;
  } else if (window.location.pathname.startsWith('/admin') && adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  } else if (userToken) {
    config.headers.Authorization = `Bearer ${userToken}`;
  } else if (adminToken) {
    config.headers.Authorization = `Bearer ${adminToken}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('tb_admin_token');
      if (window.location.pathname.startsWith('/admin') && !window.location.pathname.includes('/admin/login')) {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
