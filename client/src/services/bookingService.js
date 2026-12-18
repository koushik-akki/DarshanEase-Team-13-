import api from './api';

const bookingService = {
  createBooking: async (payload) => {
    const response = await api.post('/bookings', payload);
    return response.data;
  },

  getMyBookings: async (params = {}) => {
    const response = await api.get('/bookings/my', { params });
    return response.data;
  },

  getAllBookings: async (params = {}) => {
    const response = await api.get('/bookings', { params });
    return response.data;
  },

  getBookingById: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  cancelBooking: async (id, reason = '') => {
    const response = await api.put(`/bookings/${id}/cancel`, { reason });
    return response.data;
  },

  verifyQrTicket: async (payload) => {
    const response = await api.post('/bookings/verify-qr', payload);
    return response.data;
  }
};

export default bookingService;
