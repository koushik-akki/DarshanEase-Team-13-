import api from './api';

const slotService = {
  getSlots: async (params = {}) => {
    const response = await api.get('/slots', { params });
    return response.data;
  },

  createSlot: async (payload) => {
    const response = await api.post('/slots', payload);
    return response.data;
  },

  bulkCreateSlots: async (payload) => {
    const response = await api.post('/slots/bulk', payload);
    return response.data;
  },

  updateSlot: async (id, payload) => {
    const response = await api.put(`/slots/${id}`, payload);
    return response.data;
  },

  deleteSlot: async (id) => {
    const response = await api.delete(`/slots/${id}`);
    return response.data;
  }
};

export default slotService;
