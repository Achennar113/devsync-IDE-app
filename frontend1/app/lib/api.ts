import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (email: string, username: string, password: string) =>
    api.post('/auth/register', { email, username, password }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

export const workspaceAPI = {
  create: (name: string) => api.post('/workspace', { name }),
  getAll: () => api.get('/workspace'),
  getById: (id: string) => api.get(`/workspace/${id}`),
  update: (id: string, code: string) => api.put(`/workspace/${id}`, { code }),
};

export const notesAPI = {
  create: (workspaceId: string, title: string, content: string) =>
    api.post('/notes', { workspaceId, title, content }),
  getByWorkspace: (workspaceId: string) =>
    api.get(`/notes/workspace/${workspaceId}`),
  update: (id: string, title: string, content: string) =>
    api.put(`/notes/${id}`, { title, content }),
  delete: (id: string) => api.delete(`/notes/${id}`),
};

export default api;