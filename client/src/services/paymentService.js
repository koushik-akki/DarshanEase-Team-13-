import api from './api';

const paymentService = {
  processMockPayment: async (payload) => {
    const response = await api.post('/payments/checkout', payload);
    return response.data;
  },

  getMyPayments: async (params = {}) => {
    const response = await api.get('/payments/my', { params });
    return response.data;
  },

  getAllPayments: async (params = {}) => {
    const response = await api.get('/payments', { params });
    return response.data;
  },

  processRefund: async (id) => {
    const response = await api.put(`/payments/${id}/refund`);
    return response.data;
  }
};

export default paymentService;
