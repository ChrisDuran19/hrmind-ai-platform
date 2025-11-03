// src/services/api.js
import axios from 'axios';
import toast from 'react-hot-toast';

// Crear instancia de axios con configuración base
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Permitir cookies
});

// ==================== REQUEST INTERCEPTOR ====================
api.interceptors.request.use(
  (config) => {
    // Filtrar parámetros inválidos en peticiones GET
    if (config.method === 'get' && config.params) {
      config.params = Object.fromEntries(
        Object.entries(config.params).filter(([key, value]) => {
          // Elimina valores nulos, undefined, vacíos, "undefined" o "all"
          return (
            value != null &&
            value !== '' &&
            value !== 'undefined' &&
            value !== 'null' &&
            value !== 'all'
          );
        })
      );
    }

    // Añadir token de autenticación
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log de request en desarrollo
    if (import.meta.env.DEV) {
      console.log(`📤 API Request: ${config.method?.toUpperCase()} ${config.url}`, config.params || config.data);
    }

    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// ==================== RESPONSE INTERCEPTOR ====================
api.interceptors.response.use(
  (response) => {
    // Log de response en desarrollo
    if (import.meta.env.DEV) {
      console.log(`📥 API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`, response.data);
    }
    
    return response.data;
  },
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      'Error en la solicitud';

    console.error('❌ API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: message,
      data: error.response?.data
    });

    // Mostrar toast de error
    toast.error(message);

    // Redirigir al login si no autorizado
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      window.location.href = '/login';
    }

    return Promise.reject(error);
  }
);

// ==================== AUTH API ====================
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post('/auth/reset-password', { token, password }),
};

// ==================== DASHBOARD API ====================
export const dashboardAPI = {
  getAll: (period = 'month') => api.get('/dashboard', { params: { period } }),
  getStats: () => api.get('/dashboard/stats'),
  getTrends: () => api.get('/dashboard/trends'),
  getDepartmentStats: () => api.get('/dashboard/department-stats'),
  getRecentActivity: () => api.get('/dashboard/recent-activity'),
  getSentimentTrend: (months = 6) => api.get('/dashboard/sentiment-trend', { params: { months } }),
  getTopPerformers: (limit = 3) => api.get('/dashboard/top-performers', { params: { limit } }),
  getAlerts: () => api.get('/dashboard/alerts'),
  getUpcomingTasks: (limit = 4) => api.get('/dashboard/upcoming-tasks', { params: { limit } }),
  exportReport: (format = 'pdf') => api.get('/dashboard/export', { 
    params: { format },
    responseType: 'blob' 
  }),
};

// ==================== PROFESSIONALS API ====================
export const professionalsAPI = {
  getAll: (params) => api.get('/professionals', { params }),
  getById: (id) => api.get(`/professionals/${id}`),
  create: (data) => api.post('/professionals', data),
  update: (id, data) => api.put(`/professionals/${id}`, data),
  delete: (id) => api.delete(`/professionals/${id}`),
  approve: (id) => api.patch(`/professionals/${id}/approve`),
  reject: (id) => api.patch(`/professionals/${id}/reject`),
  suspend: (id) => api.patch(`/professionals/${id}/suspend`),
  activate: (id) => api.patch(`/professionals/${id}/activate`),
  getStats: () => api.get('/professionals/stats'),
  getByType: (type) => api.get(`/professionals/type/${type}`),
  search: (query) => api.get('/professionals/search', { params: { q: query } }),
};

// ==================== CONSULTATIONS API ====================
export const consultationsAPI = {
  getAll: (params) => api.get('/consultations', { params }),
  getById: (id) => api.get(`/consultations/${id}`),
  create: (data) => api.post('/consultations/create', data),
  update: (id, data) => api.put(`/consultations/${id}`, data),
  cancel: (id) => api.patch(`/consultations/${id}/cancel`),
  complete: (id) => api.patch(`/consultations/${id}/complete`),
  reschedule: (id, data) => api.patch(`/consultations/${id}/reschedule`, data),
  getUpcoming: () => api.get('/consultations/upcoming'),
  getPast: () => api.get('/consultations/past'),
  getStats: () => api.get('/consultations/stats'),
};

// ==================== EVALUATIONS API ====================
export const evaluationsAPI = {
  getAll: (params) => api.get('/evaluations', { params }),
  getById: (id) => api.get(`/evaluations/${id}`),
  create: (data) => api.post('/evaluations', data),
  update: (id, data) => api.put(`/evaluations/${id}`, data),
  delete: (id) => api.delete(`/evaluations/${id}`),
  submit: (id, responses) => api.post(`/evaluations/${id}/submit`, { responses }),
  getAIAnalysis: (id) => api.get(`/evaluations/${id}/ai-analysis`),
  getStats: () => api.get('/evaluations/stats'),
  getByEmployee: (employeeId) => api.get(`/evaluations/employee/${employeeId}`),
};

// ==================== EMPLOYEES API ====================
export const employeesAPI = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  getByDepartment: (department) => api.get(`/employees/department/${department}`),
  search: (query) => api.get('/employees/search', { params: { q: query } }),
  getStats: () => api.get('/employees/stats'),
  exportData: (format = 'csv') => api.get('/employees/export', { 
    params: { format },
    responseType: 'blob' 
  }),
};

// ==================== BURNOUT API ====================
export const burnoutAPI = {
  getModelInfo: () => api.get('/predictions/model/info'),
  getPredictions: (params) => api.get('/predictions', { params }),
  predictEmployee: (employeeId, data) => api.post(`/predictions/employee/${employeeId}`, data),
  getMetrics: (userId) => api.get(`/burnout/metrics/${userId}`),
  submitMetrics: (data) => api.post('/burnout/metrics', data),
  getPrediction: (userId) => api.get(`/burnout/prediction/${userId}`),
  getTeamOverview: () => api.get('/burnout/team-overview'),
  getHistory: (employeeId) => api.get(`/burnout/history/${employeeId}`),
  getStats: () => api.get('/burnout/stats'),
};

// ==================== CLIMATE API ====================
export const climateAPI = {
  getData: () => api.get('/climate'),
  getSurveys: (params) => api.get('/climate/surveys', { params }),
  getSurveyById: (id) => api.get(`/climate/surveys/${id}`),
  createSurvey: (data) => api.post('/climate/surveys', data),
  submitSurvey: (data) => api.post('/climate/surveys/submit', data),
  getAnalytics: () => api.get('/climate/analytics'),
  getSentimentTrends: () => api.get('/climate/sentiment-trends'),
  getStats: () => api.get('/climate/stats'),
};

// ==================== ANALYTICS API ====================
export const analyticsAPI = {
  getData: (range = 'month') => api.get('/analytics', { params: { range } }),
  getMetrics: () => api.get('/analytics/metrics'),
  getChart: (type) => api.get(`/analytics/chart/${type}`),
  getReport: (params) => api.get('/analytics/report', { params }),
  exportData: (format = 'pdf') => api.get('/analytics/export', {
    params: { format },
    responseType: 'blob'
  }),
};

// ==================== CHATBOT API ====================
export const chatbotAPI = {
  sendMessage: (message, context) => api.post('/chatbot/message', { message, context }),
  getHistory: (sessionId) => api.get(`/chatbot/history/${sessionId}`),
  clearHistory: (sessionId) => api.delete(`/chatbot/history/${sessionId}`),
  getFAQ: () => api.get('/chatbot/faq'),
};

// ==================== AI API ====================
export const aiAPI = {
  generateQuestions: (data) => api.post('/ai/generate-questions', data),
  analyzeSentiment: (text) => api.post('/ai/analyze-sentiment', { text }),
  chatAssistant: (message) => api.post('/ai/chat', { message }),
  getRecommendations: (type, context) => api.post('/ai/recommendations', { type, context }),
};

// ==================== USERS API ====================
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changeRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
};

// ==================== COMPANY API ====================
export const companyAPI = {
  getAll: () => api.get('/companies'),
  getById: (id) => api.get(`/companies/${id}`),
  create: (data) => api.post('/companies', data),
  update: (id, data) => api.put(`/companies/${id}`, data),
  delete: (id) => api.delete(`/companies/${id}`),
  getStats: (id) => api.get(`/companies/${id}/stats`),
  getCurrent: () => api.get('/companies/current'),
  updateSettings: (id, settings) => api.put(`/companies/${id}/settings`, settings),
};

// ==================== NOTIFICATIONS API ====================
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getById: (id) => api.get(`/notifications/${id}`),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAll: () => api.delete('/notifications/all'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  subscribe: (data) => api.post('/notifications/subscribe', data),
};

// ==================== REPORTS API ====================
export const reportsAPI = {
  generate: (type, params) => api.post('/reports/generate', { type, ...params }),
  getAll: (params) => api.get('/reports', { params }),
  getById: (id) => api.get(`/reports/${id}`),
  download: (id) => api.get(`/reports/${id}/download`, { responseType: 'blob' }),
  delete: (id) => api.delete(`/reports/${id}`),
  schedule: (data) => api.post('/reports/schedule', data),
  getScheduled: () => api.get('/reports/scheduled'),
};

// ==================== TEAM API ====================
export const teamAPI = {
  getAll: (params) => api.get('/teams', { params }),
  getById: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  delete: (id) => api.delete(`/teams/${id}`),
  getMembers: (id) => api.get(`/teams/${id}/members`),
  addMember: (id, userId) => api.post(`/teams/${id}/members`, { userId }),
  removeMember: (id, userId) => api.delete(`/teams/${id}/members/${userId}`),
  getStats: (id) => api.get(`/teams/${id}/stats`),
};

// ==================== SETTINGS API ====================
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
  getByCategory: (category) => api.get(`/settings/${category}`),
  updateByCategory: (category, data) => api.put(`/settings/${category}`, data),
};

// Exportar instancia de axios por si se necesita hacer peticiones custom
export { api };

// Exportar todo como objeto default
export default {
  auth: authAPI,
  dashboard: dashboardAPI,
  professionals: professionalsAPI,
  consultations: consultationsAPI,
  evaluations: evaluationsAPI,
  employees: employeesAPI,
  burnout: burnoutAPI,
  climate: climateAPI,
  analytics: analyticsAPI,
  chatbot: chatbotAPI,
  ai: aiAPI,
  users: usersAPI,
  company: companyAPI,
  notifications: notificationsAPI,
  reports: reportsAPI,
  team: teamAPI,
  settings: settingsAPI,
};