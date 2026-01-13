import axios from 'axios';

const API = axios.create({ baseURL: 'http://localhost:9000/api' });

// Automatically attach JWT token if available
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Named exports for all services to fix "Not Found" compilation errors
export const authService = {
    login: (creds) => API.post('/auth/login', creds),
    register: (data) => API.post('/auth/register', data),
};

export const planService = {
    getPlans: () => API.get('/plans'),
    // Added for BrowsePlans/Offers consistency
    getOffers: () => API.get('/plans/offers'), 
};

export const orderService = {
    // This handles the data including your selected payment_method
    addOrder: (orderData) => API.post('/payments/initiate', orderData), 
    
    // Updated to match your history component calls
    getOrders: (email) => API.get(`/payments/history/${email}`),
    getHistory: (email) => API.get(`/payments/history/${email}`), 
    
    confirmOrder: (id) => API.post(`/payments/confirm/${id}`),
};

export const aiService = {
    // Supporting both 'chat' and 'askAI' for your components
    chat: (message) => API.post('/ai/chat', { message }),
    askAI: (question) => API.post('/ai/ask', { question }),
    getRecommendation: (email) => API.post('/ai/recommendPlan', { email }),
};

export default API;