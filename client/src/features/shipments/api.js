import { api } from "../../lib/api";

export async function getShipments(params) {
  const { data } = await api.get("/shipments", { params });
  return { items: data.data, meta: data.meta ?? null };
}

export async function getShipment(id) {
  const { data } = await api.get(`/shipments/${id}`);
  return data.data;
}

export async function createShipment(payload) {
  const { data } = await api.post("/shipments", {
    sales_order_id: payload.sales_order_id,
    courier: payload.courier.trim(),
    tracking_no: payload.tracking_no.trim(),
    shipped_at: payload.shipped_at,
  });
  return data;
}
