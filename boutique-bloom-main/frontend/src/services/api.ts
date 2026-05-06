import axios from "axios";

// ─── Base URL (set VITE_API_URL in your .env) ─────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL || "https://vastra.glamgrip.co.in/api";
const ADMIN_PW = import.meta.env.VITE_ADMIN_PASSWORD || "vastradhya2026";

// ─── Public API instance ──────────────────────────────────────────────────────
const API = axios.create({ baseURL: API_BASE });

// ─── Admin API instance (sends password header automatically) ─────────────────
const AdminAPI = axios.create({
  baseURL: API_BASE,
  headers: { "x-admin-password": ADMIN_PW },
});

// ═════════════════════════════════════════════════════════════════════════════
//  PUBLIC – Products
// ═════════════════════════════════════════════════════════════════════════════
export const productApi = {
  /** All products, newest first */
  getAll: () => API.get("/products"),

  /** Best sellers: isBestSeller=true OR likes >= threshold */
  getBestSellers: () => API.get("/products/bestsellers"),

  /** Products flagged as new arrivals */
  getNewArrivals: () => API.get("/products/new-arrivals"),

  /** Products filtered by category */
  getByCategory: (category: string) =>
    API.get(`/products/category/${encodeURIComponent(category)}`),

  /** Single product by ID */
  getById: (id: string) => API.get(`/products/${id}`),

  /** Increment likes */
  toggleLike: (id: string) => API.post(`/products/${id}/like`),

  /** Decrement likes */
  unlike: (id: string) => API.post(`/products/${id}/unlike`),
};

// ═════════════════════════════════════════════════════════════════════════════
//  PUBLIC – Categories
// ═════════════════════════════════════════════════════════════════════════════
export const categoryApi = {
  /** Returns string[] e.g. ['Saree', 'Kurti', ...] */
  getAll: () => API.get<string[]>("/categories"),
};

// ═════════════════════════════════════════════════════════════════════════════
//  ADMIN – Products
// ═════════════════════════════════════════════════════════════════════════════
export const adminProductApi = {
  /** All products (admin view, full detail) */
  getAll: () => AdminAPI.get("/admin/products"),

  /** Create product — send as FormData (includes image files) */
  create: (formData: FormData) =>
    AdminAPI.post("/admin/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  /** Update product — send as FormData */
  update: (id: string, formData: FormData) =>
    AdminAPI.put(`/admin/products/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  /** Delete product + its S3 images */
  delete: (id: string) => AdminAPI.delete(`/admin/products/${id}`),
};

// ═════════════════════════════════════════════════════════════════════════════
//  ADMIN – Categories
// ═════════════════════════════════════════════════════════════════════════════
export interface AdminCategory {
  _id: string;
  name: string;
}

export const adminCategoryApi = {
  getAll: () => AdminAPI.get<AdminCategory[]>("/admin/categories"),
  create: (name: string) => AdminAPI.post("/admin/categories", { name }),
  delete: (id: string) => AdminAPI.delete(`/admin/categories/${id}`),
};