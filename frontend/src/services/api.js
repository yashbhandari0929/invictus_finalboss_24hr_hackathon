import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (credentials) => api.post('/auth/login', credentials);
export const register = (userData) => api.post('/auth/register', userData);

// Components
export const getComponents = () => api.get('/components');
export const getComponent = (id) => api.get(`/components/${id}`);
export const createComponent = (data) => api.post('/components', data);
export const updateComponent = (id, data) => api.put(`/components/${id}`, data);
export const deleteComponent = (id) => api.delete(`/components/${id}`);

// PCBs
export const getPCBs = () => api.get('/pcbs');
export const getPCB = (id) => api.get(`/pcbs/${id}`);
export const createPCB = (data) => api.post('/pcbs', data);
export const updatePCB = (id, data) => api.put(`/pcbs/${id}`, data);
export const deletePCB = (id) => api.delete(`/pcbs/${id}`);

// Production
export const recordProduction = (data) => api.post('/production/record', data);
export const getConsumptionHistory = () => api.get('/production/history');

// Analytics
export const getDashboardStats = () => api.get('/analytics/dashboard');
export const getTopConsumed = () => api.get('/analytics/top-consumed');
export const getLowStock = () => api.get('/analytics/low-stock');
export const getComponentConsumption = () => api.get('/analytics/component-consumption');
export const getProcurementTriggers = () => api.get('/analytics/procurement-triggers');

// Excel Import/Export
export const importComponents = (formData) => {
  return api.post('/excel/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const exportComponents = () => {
  return api.get('/excel/export/components', { responseType: 'blob' });
};

export const exportConsumption = () => {
  return api.get('/excel/export/consumption', { responseType: 'blob' });
};

export default api;