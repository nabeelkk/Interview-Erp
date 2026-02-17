import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const questionAPI = {
  getAll: (params) => api.get('/questions', { params }),
  getById: (id) => api.get(`/questions/${id}`),
  create: (data) => api.post('/questions', data),
  update: (id, data) => api.put(`/questions/${id}`, data),
  delete: (id) => api.delete(`/questions/${id}`),
  getStats: () => api.get('/questions/stats'),
};

export const candidateAPI = {
  getAll: (params) => api.get('/candidates', { params }),
  getById: (id) => api.get(`/candidates/${id}`),
  create: (data) => api.post('/candidates', data),
  update: (id, data) => api.put(`/candidates/${id}`, data),
  delete: (id) => api.delete(`/candidates/${id}`),
  getStats: () => api.get('/candidates/stats'),
};

export const interviewAPI = {
  getAll: (params) => api.get('/interviews', { params }),
  getById: (id) => api.get(`/interviews/${id}`),
  create: (data) => api.post('/interviews', data),
  updateResponse: (interviewId, responseId, data) => 
    api.put(`/interviews/${interviewId}/responses/${responseId}`, data),
  complete: (id, data) => api.put(`/interviews/${id}/complete`, data),
  delete: (id) => api.delete(`/interviews/${id}`),
  getLeaderboard: (params) => api.get('/interviews/leaderboard', { params }),
  getStats: () => api.get('/interviews/stats'),
};

export default api;