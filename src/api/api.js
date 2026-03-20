import axios from 'axios';

const API_BASE = "http://localhost:9010/api";

// Create a dedicated Axios instance
const api = axios.create({
  baseURL: API_BASE,
});

// 🔥 THE INTERCEPTOR: Automatically attach the token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);
// 🔥 THE NEW BOUNCER: Catches expired tokens and kicks the user out
api.interceptors.response.use(
  (response) => response, // If the request is good, pass it through
  (error) => {
    // If Django says "401 Unauthorized" (Expired or Invalid Token)
    if (error.response && error.response.status === 401) {
      console.warn("Token expired. Logging out.");
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/login'; // Force them back to the login page
    }
    return Promise.reject(error);
  }
);

// ------------------- Authentication -------------------
export const loginUser = (credentials) => 
  axios.post(`${API_BASE}/token/`, credentials); // Use standard axios here to avoid interceptor loops before login

// ------------------- Products -------------------
export const getProducts = (lowStock = false) =>
  api.get(`/products/`, { params: { low_stock: lowStock } });

export const getProduct = (id) =>
  api.get(`/products/${id}/`);

export const createProduct = (data) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });
  return api.post(`/products/`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const updateProduct = (id, data) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    if (key === "image" && typeof data[key] === "string") return;
    if (data[key] !== null && data[key] !== undefined) {
      formData.append(key, data[key]);
    }
  });
  return api.patch(`/products/${id}/`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const adjustStock = (id, amount, type, note = '') =>
  api.post(`/products/${id}/adjust-stock/`, { amount, type, note });

export const getStockHistory = (id) =>
  api.get(`/products/${id}/history/`);

export const deleteProduct = (id) =>
  api.delete(`/products/${id}/`);

// ------------------- Categories -------------------
export const getCategories = () =>
  api.get(`/categories/`);

export const createCategory = (data) =>
  api.post(`/categories/`, data);

export const updateCategory = (id, data) =>
  api.put(`/categories/${id}/`, data);

export const deleteCategory = (id) =>
  api.delete(`/categories/${id}/`);

// ------------------- Suppliers -------------------
export const getSuppliers = () =>
  api.get(`/suppliers/`);

// ------------------- Stock Movements -------------------
export const getStockMovements = (limit = 5) =>
  api.get(`/stockmovement/`, { params: { limit } });