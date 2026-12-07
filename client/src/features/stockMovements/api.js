import { api } from "../../lib/api";

export async function getStockMovements(params) {
  const { data } = await api.get("/stock-movements", { params });
  return { items: data.data, meta: data.meta ?? null };
}
