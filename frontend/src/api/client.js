import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || ''
});

export const assetsApi = {
  upload: (formData) =>
    API.post('/api/assets/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  list: () => API.get('/api/assets'),
  get: (id) => API.get(`/api/assets/${id}`),
  delete: (id) => API.delete(`/api/assets/${id}`)
};

export const postsApi = {
  postNow: (data) => API.post('/api/posts/now', data),
  schedule: (data) => API.post('/api/posts/schedule', data),
  list: (status) => API.get('/api/posts', { params: status ? { status } : {} }),
  delete: (id) => API.delete(`/api/posts/${id}`)
};
