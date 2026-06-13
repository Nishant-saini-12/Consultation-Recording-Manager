import api from './api';

const recordingService = {
  getRecordings: async (params = {}) => {
    const response = await api.get('/recordings', { params });
    return response.data;
  },
  getRecordingById: async (id) => {
    const response = await api.get(`/recordings/${id}`);
    return response.data;
  },
  uploadRecording: async (formData, onUploadProgress) => {
    const response = await api.post('/recordings/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return response.data;
  },
  deleteRecording: async (id) => {
    const response = await api.delete(`/recordings/${id}`);
    return response.data;
  },
  generateTranscript: async (id) => {
    const response = await api.post(`/recordings/${id}/transcript`);
    return response.data;
  },
  generateSummary: async (id) => {
    const response = await api.post(`/recordings/${id}/summary`);
    return response.data;
  },
  getAdminAnalytics: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },
  getAdminUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  getAdminConsultants: async () => {
    const response = await api.get('/admin/consultants');
    return response.data;
  },
  createConsultant: async (data) => {
    const response = await api.post('/admin/consultants', data);
    return response.data;
  },
  updateConsultant: async (id, data) => {
    const response = await api.put(`/admin/consultants/${id}`, data);
    return response.data;
  },
  deleteConsultant: async (id) => {
    const response = await api.delete(`/admin/consultants/${id}`);
    return response.data;
  },
};

export default recordingService;
