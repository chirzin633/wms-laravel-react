import { api } from "./../../lib/api";

export async function getStocks(params) {
  const { data } = await api.get("/stocks", { params });
  return { items: data.data, meta: data.meta ?? null };
}

export async function getStockSummary(productId) {
  const { data } = await api.get(`/stocks/${productId}/summary`);
  return data.data;
}

export async function adjustStock(payload) {
  const { data } = await api.post("/stocks/adjustment", payload);
  return data;
}
