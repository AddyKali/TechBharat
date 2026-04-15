import { create } from 'zustand';
import api from '../utils/api';

const useUserStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('tb_user_token') || null,
  isAuthenticated: !!localStorage.getItem('tb_user_token'),
  accessibleCourses: [],
  isLoading: false,
  error: null,

  signup: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/users/signup', { name, email, password });
      localStorage.setItem('tb_user_token', data.token);
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
      // Fetch accessible courses after signup
      get().fetchMyCourses();
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || 'Signup failed';
      set({ error: message, isLoading: false });
      return { success: false, error: message };
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post('/users/login', { email, password });
      localStorage.setItem('tb_user_token', data.token);
      set({ user: data.user, token: data.token, isAuthenticated: true, isLoading: false });
      // Fetch accessible courses after login
      get().fetchMyCourses();
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || 'Login failed';
      const statusCode = err.response?.status;
      set({ error: message, isLoading: false });
      
      // Return additional info for rate limiting (429 status)
      if (statusCode === 429) {
        return {
          success: false,
          error: message,
          isRateLimited: true,
          lockoutTime: err.response?.data?.lockoutTime,
        };
      }
      
      return { success: false, error: message };
    }
  },

  logout: () => {
    localStorage.removeItem('tb_user_token');
    set({ user: null, token: null, isAuthenticated: false, accessibleCourses: [] });
  },

  fetchMe: async () => {
    if (!get().token) return;
    try {
      const { data } = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      set({ user: data.user, isAuthenticated: true });
      get().fetchMyCourses();
    } catch {
      get().logout();
    }
  },

  fetchMyCourses: async () => {
    if (!get().token) return;
    try {
      const { data } = await api.get('/users/my-courses', {
        headers: { Authorization: `Bearer ${get().token}` },
      });
      set({ accessibleCourses: data.courseIds || [] });
    } catch {
      set({ accessibleCourses: [] });
    }
  },
}));

export default useUserStore;
