import { api } from "./../../lib/api";

export async function getWarehouses() {
  const { data } = await api.get("/warehouses");
  return data.data;
}

export async function getWarehouse(id) {
  const { data } = await api.get(`/warehouses/${id}`);
  return data.data;
}
