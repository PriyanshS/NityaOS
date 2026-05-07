import axios from 'axios';
import { store } from '../store';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401) {
      store.dispatch({ type: 'auth/logout' });
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (data) => api.post('/api/auth/login', data),
  register: (data) => api.post('/api/auth/register', data),
  me: () => api.get('/api/auth/me'),
};

export const dashboardAPI = {
  stats: () => api.get('/api/dashboard/stats'),
  search: (q) => api.get(`/api/dashboard/search?q=${q}`),
};

export const patientsAPI = {
  list: (params) => api.get('/api/patients/', { params }),
  get: (id) => api.get(`/api/patients/${id}`),
  create: (data) => api.post('/api/patients/', data),
  update: (id, data) => api.put(`/api/patients/${id}`, data),
  delete: (id) => api.delete(`/api/patients/${id}`),
  timeline: (id) => api.get(`/api/patients/${id}/timeline`),
};

export const doctorsAPI = {
  list: (params) => api.get('/api/doctors/', { params }),
  get: (id) => api.get(`/api/doctors/${id}`),
  create: (data) => api.post('/api/doctors/', data),
  update: (id, data) => api.put(`/api/doctors/${id}`, data),
  delete: (id) => api.delete(`/api/doctors/${id}`),
};

export const nursesAPI = {
  list: (params) => api.get('/api/nurses/', { params }),
  create: (data) => api.post('/api/nurses/', data),
  update: (id, data) => api.put(`/api/nurses/${id}`, data),
  delete: (id) => api.delete(`/api/nurses/${id}`),
};

export const departmentsAPI = {
  list: () => api.get('/api/departments/'),
  get: (id) => api.get(`/api/departments/${id}`),
  create: (data) => api.post('/api/departments/', data),
  update: (id, data) => api.put(`/api/departments/${id}`, data),
};

export const recordsAPI = {
  list: (params) => api.get('/api/records/', { params }),
  get: (id) => api.get(`/api/records/${id}`),
  create: (data) => api.post('/api/records/', data),
  update: (id, data) => api.put(`/api/records/${id}`, data),
};

export const billsAPI = {
  list: (params) => api.get('/api/bills/', { params }),
  get: (id) => api.get(`/api/bills/${id}`),
  create: (data) => api.post('/api/bills/', data),
  pay: (id, amount) => api.patch(`/api/bills/${id}/pay?paid_amount=${amount}`),
};

export default api;
