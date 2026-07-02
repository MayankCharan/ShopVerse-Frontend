import api from "./api";

export const getAdminProducts = () => api.get("/admin/products");
export const createAdminProduct = (data) =>
  api.post("/admin/product/new", data);
export const deleteAdminProduct = (id) => api.delete(`/admin/product/${id}`);

export const getSellerProducts = () => api.get("/seller/products");
export const createSellerProduct = (data) =>
  api.post("/seller/product/new", data);
export const deleteSellerProduct = (id) => api.delete(`/seller/product/${id}`);
export const getAdminDashboardStats = () => api.get("/admin/dashboard-stats");
export const getAdminOrders = () => api.get("/admin/orders");
export const updateAdminOrderStatus = (id, status) =>
  api.put(`/admin/order/${id}/status`, { status });
export const getAdminUsers = () => api.get("/admin/users");
export const updateAdminUserRole = (id, role) =>
  api.put(`/admin/user/${id}/role`, { role });

export const getSellerDashboardStats = () => api.get("/seller/dashboard-stats");
export const getSellerOrders = () => api.get("/seller/orders");
export const updateSellerOrderStatus = (id, status) =>
  api.put(`/seller/order/${id}/status`, { status });
export const updateSellerRequest = (id, status) =>
  api.put(`/admin/user/${id}/seller-status`, { status });
