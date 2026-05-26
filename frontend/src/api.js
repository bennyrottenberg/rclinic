import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const clientsApi = {
  getAll: (search) => api.get('/clients', { params: { search } }),
  getOne: (id) => api.get(`/clients/${id}`),
  create: (data) => api.post('/clients', data),
  update: (id, data) => api.put(`/clients/${id}`, data),
  delete: (id) => api.delete(`/clients/${id}`)
};

export const treatmentsApi = {
  getByClient: (clientId) => api.get(`/treatments/client/${clientId}`),
  create: (data) => api.post('/treatments', data),
  update: (id, data) => api.put(`/treatments/${id}`, data),
  delete: (id) => api.delete(`/treatments/${id}`)
};

export const treatmentPlansApi = {
  getByClient: (clientId) => api.get(`/treatment-plans/client/${clientId}`),
  create: (data) => api.post('/treatment-plans', data),
  update: (id, data) => api.put(`/treatment-plans/${id}`, data),
  delete: (id) => api.delete(`/treatment-plans/${id}`)
};

export const photosApi = {
  upload: (formData) => api.post('/photos', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getByClient: (clientId) => api.get(`/photos/client/${clientId}`),
  delete: (id) => api.delete(`/photos/${id}`)
};

export const paymentsApi = {
  getByClient: (clientId) => api.get(`/payments/client/${clientId}`),
  create: (data) => api.post('/payments', data),
  delete: (id) => api.delete(`/payments/${id}`)
};

export const inventoryApi = {
  getAll: () => api.get('/inventory'),
  create: (data) => api.post('/inventory', data),
  update: (id, data) => api.put(`/inventory/${id}`, data),
  delete: (id) => api.delete(`/inventory/${id}`)
};

export const reportsApi = {
  income: (from, to) => api.get('/reports/income', { params: { from, to } }),
  monthly: (year) => api.get('/reports/monthly', { params: { year } })
};
