const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const TOKEN_KEY = 'aquamart_token';

export const getAuthToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
};

export const setAuthToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
};

export const apiRequest = async (path, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
};

export const authApi = {
  register: (payload) =>
    apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
  getMe: () => apiRequest('/api/auth/me'),
};

export const categoryApi = {
  list: (includeInactive = false) =>
    apiRequest(`/api/categories${includeInactive ? '?includeInactive=true' : ''}`),
  create: (payload) =>
    apiRequest('/api/categories', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) =>
    apiRequest(`/api/categories/${id}`, { method: 'DELETE' }),
};

export const productApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    return apiRequest(`/api/products${qs ? `?${qs}` : ''}`);
  },
  getById: (id) => apiRequest(`/api/products/${id}`),
  create: (payload) =>
    apiRequest('/api/products', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) =>
    apiRequest(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (id) =>
    apiRequest(`/api/products/${id}`, { method: 'DELETE' }),
};

export const cartApi = {
  get: () => apiRequest('/api/cart'),
  add: (productId, quantity = 1) =>
    apiRequest('/api/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    }),
  updateItem: (productId, quantity) =>
    apiRequest(`/api/cart/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    }),
  removeItem: (productId) =>
    apiRequest(`/api/cart/${productId}`, { method: 'DELETE' }),
  clear: () => apiRequest('/api/cart', { method: 'DELETE' }),
};

export const orderApi = {
  create: (payload) =>
    apiRequest('/api/orders', { method: 'POST', body: JSON.stringify(payload) }),
  myOrders: () => apiRequest('/api/orders/my-orders'),
  getById: (id) => apiRequest(`/api/orders/${id}`),
};

export const paymentApi = {
  createOrder: (orderId) =>
    apiRequest('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    }),
  verify: (payload) =>
    apiRequest('/api/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  failure: (payload) =>
    apiRequest('/api/payments/failure', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const adminApi = {
  dashboard: () => apiRequest('/api/admin/dashboard'),
  orders: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/api/admin/orders${query ? `?${query}` : ''}`);
  },
  updateOrderStatus: (id, orderStatus) =>
    apiRequest(`/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ orderStatus }),
    }),
  payments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/api/admin/payments${query ? `?${query}` : ''}`);
  },
};
