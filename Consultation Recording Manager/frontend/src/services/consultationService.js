import api from './api';

const consultationService = {
  getConsultations: async (params = {}) => {
    const response = await api.get('/consultations', { params });
    return response.data;
  },
  getConsultationById: async (id) => {
    const response = await api.get(`/consultations/${id}`);
    return response.data;
  },
  createConsultation: async (data) => {
    const response = await api.post('/consultations', data);
    return response.data;
  },
  updateConsultation: async (id, data) => {
    const response = await api.put(`/consultations/${id}`, data);
    return response.data;
  },
  deleteConsultation: async (id) => {
    const response = await api.delete(`/consultations/${id}`);
    return response.data;
  },
};

export default consultationService;
