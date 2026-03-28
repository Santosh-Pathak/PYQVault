import axios, { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('pyqvault_admin_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pyqvault_admin_token');
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  verify: async () => {
    const response = await api.get('/auth/verify');
    return response.data;
  },
};

export const examsApi = {
  getAll: async (category?: string) => {
    const params = category ? { category } : {};
    const response = await api.get('/exams', { params });
    return response.data;
  },
  getBySlug: async (slug: string) => {
    const response = await api.get(`/exams/${slug}`);
    return response.data;
  },
  getCategories: async () => {
    const response = await api.get('/exams/categories');
    return response.data;
  },
};

export const papersApi = {
  getAll: async (params: { examSlug?: string; year?: number; page?: number; limit?: number }) => {
    const response = await api.get('/papers', { params });
    return response.data;
  },
  search: async (params: { q?: string; examSlug?: string; yearFrom?: number; yearTo?: number; page?: number; limit?: number }) => {
    const response = await api.get('/papers/search', { params });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/papers/${id}`);
    return response.data;
  },
};

export const adminApi = {
  upload: async (formData: FormData) => {
    const response = await api.post('/admin/papers/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  // This endpoint is reused for all moderation views via `status` query:
  // status=pending|approved|rejected|all
  getPending: async (status: string = 'pending', page = 1, limit = 20) => {
    const response = await api.get('/admin/papers/pending', {
      params: { status, page, limit }
    });
    return response.data;
  },
  update: async (id: string, data: { status?: string; year?: number; shift?: string; subject?: string }) => {
    const response = await api.patch(`/admin/papers/${id}`, data);
    return response.data;
  },
  delete: async (id: string) => {
    const response = await api.delete(`/admin/papers/${id}`);
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  runScrape: async () => {
    const response = await api.post('/admin/scrape/run');
    return response.data;
  },
  createExam: async (data: { slug: string; name: string; category: string; shortName?: string; authority?: string; description?: string }) => {
    const response = await api.post('/admin/exams', data);
    return response.data;
  },
};

export default api;
