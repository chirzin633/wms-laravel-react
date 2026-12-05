import { api } from "./../../lib/api";

export async function getProducts(params) {
  const { data } = await api.get("/products", { params });
  return { items: data.data, meta: data.meta ?? null };
}

export async function getProduct(id) {
  const { data } = await api.get(`/products/${id}`);
  return data.data;
}

export async function createProduct(payload) {
  const { data } = await api.post("/products", payload);
  return data.data;
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${id}`, payload);
  return data;
}

export async function deleteProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}

export async function getProductQr(id) {
  const { data } = await api.get(`/products/${id}/qr`);
  return data.data;
}

export async function getProductStockSummary(id) {
  const { data } = await api.get(`/stocks/${id}/summary`);
  return data.data;
}
