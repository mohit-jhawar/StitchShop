import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const loginAPI = (data) => api.post('/auth/login', data);
export const registerAPI = (data) => api.post('/auth/register', data);
export const getMeAPI = () => api.get('/auth/me');
export const updateProfileAPI = (data) => api.put('/auth/profile', data);
export const toggleWishlistAPI = (designId) => api.post(`/auth/wishlist/${designId}`);
export const getWishlistAPI = () => api.get('/auth/wishlist');
export const saveMeasurementProfileAPI = (data) => api.post('/auth/measurement-profiles', data);
export const deleteMeasurementProfileAPI = (profileId) => api.delete(`/auth/measurement-profiles/${profileId}`);

// Designs
export const getDesignsAPI = (params) => api.get('/designs', { params });
export const getDesignAPI = (id) => api.get(`/designs/${id}`);
export const createDesignAPI = (data) => api.post('/designs', data);
export const updateDesignAPI = (id, data) => api.put(`/designs/${id}`, data);
export const deleteDesignAPI = (id) => api.delete(`/designs/${id}`);

// Orders
export const createOrderAPI = (data) => api.post('/orders', data);
export const adminCreateOrderAPI = (data) => api.post('/orders/admin-create', data);
export const getMyOrdersAPI = () => api.get('/orders/my-orders');
export const getOrderAPI = (id) => api.get(`/orders/${id}`);
export const getAllOrdersAPI = (params) => api.get('/orders/all', { params });
export const updateOrderAPI = (id, data) => api.put(`/orders/${id}`, data);
export const deleteOrderAPI = (id) => api.delete(`/orders/${id}`);
export const getCustomerStatsAPI = () => api.get('/orders/customer-stats');
export const getAdminStatsAPI = () => api.get('/orders/admin-stats');
export const getMonthlyRevenueAPI = () => api.get('/orders/monthly-revenue');
export const getRevenueByDesignAPI = () => api.get('/orders/revenue-by-design');
export const exportOrdersAPI = () => api.get('/orders/export', { responseType: 'blob' });
export const rateOrderAPI = (id, data) => api.post(`/orders/${id}/rate`, data);
export const addProgressPhotoAPI = (id, data) => api.post(`/orders/${id}/progress-photo`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteProgressPhotoAPI = (id, photoIndex) => api.delete(`/orders/${id}/progress-photo/${photoIndex}`);

// Customers (Admin)
export const createCustomerAPI = (data) => api.post('/customers', data);
export const getCustomersAPI = () => api.get('/customers');
export const getCustomerAPI = (id) => api.get(`/customers/${id}`);
export const updateCustomerAPI = (id, data) => api.put(`/customers/${id}`, data);
export const getCustomerOrdersAPI = (id) => api.get(`/customers/${id}/orders`);
export const deleteCustomerAPI = (id) => api.delete(`/customers/${id}`);

// Payments
export const getAllPaymentsAPI = () => api.get('/payments/all');
export const getMyPaymentsAPI = () => api.get('/payments/my-payments');

export default api;
