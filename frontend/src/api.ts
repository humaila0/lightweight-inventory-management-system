const API = "/api";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data as T;
}

export type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  price: number;
  quantity: number;
  reorder_level: number;
  supplier_id: number | null;
  supplier_name?: string;
};

export type Supplier = {
  id: number;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
};

export type StockMovement = {
  id: number;
  product_id: number;
  type: "IN" | "OUT";
  quantity: number;
  notes: string;
  created_at: string;
  product_name: string;
  sku: string;
};

export type DashboardStats = {
  totalProducts: number;
  totalSuppliers: number;
  lowStockCount: number;
  outOfStockCount: number;
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
};

export const api = {
  getDashboard: () => request<DashboardStats>("/dashboard/stats"),
  getProducts: (search = "") =>
    request<Product[]>(`/products${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  createProduct: (body: Partial<Product>) =>
    request<Product>("/products", { method: "POST", body: JSON.stringify(body) }),
  updateProduct: (id: number, body: Partial<Product>) =>
    request<Product>(`/products/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteProduct: (id: number) =>
    request<{ message: string }>(`/products/${id}`, { method: "DELETE" }),
  getSuppliers: () => request<Supplier[]>("/suppliers"),
  createSupplier: (body: Partial<Supplier>) =>
    request<Supplier>("/suppliers", { method: "POST", body: JSON.stringify(body) }),
  updateSupplier: (id: number, body: Partial<Supplier>) =>
    request<Supplier>(`/suppliers/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  deleteSupplier: (id: number) =>
    request<{ message: string }>(`/suppliers/${id}`, { method: "DELETE" }),
  stockIn: (body: { product_id: number; quantity: number; notes?: string }) =>
    request<Product>("/stock/in", { method: "POST", body: JSON.stringify(body) }),
  stockOut: (body: { product_id: number; quantity: number; notes?: string }) =>
    request<Product>("/stock/out", { method: "POST", body: JSON.stringify(body) }),
  getStockHistory: (productId?: number) =>
    request<StockMovement[]>(
      `/stock/history${productId ? `?product_id=${productId}` : ""}`
    ),
  getCurrentStock: () => request<Product[]>("/stock/current"),
};
