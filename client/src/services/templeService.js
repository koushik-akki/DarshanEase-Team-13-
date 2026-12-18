import api from './api';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export const resolveTempleImage = (imagePath) => {
  if (!imagePath) return '/uploads/tirumala.svg';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
  return `${API_ORIGIN}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
};

const templeService = {
  getTemples: async (params = {}) => {
    const response = await api.get('/temples', { params });
    return response.data;
  },

  getTempleById: async (id) => {
    const response = await api.get(`/temples/${id}`);
    return response.data;
  },

  createTemple: async (formData) => {
    const response = await api.post('/temples', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  updateTemple: async (id, formData) => {
    const response = await api.put(`/temples/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  deleteTemple: async (id) => {
    const response = await api.delete(`/temples/${id}`);
    return response.data;
  }
};

export default templeService;
