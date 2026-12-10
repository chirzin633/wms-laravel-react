import { api } from "../../lib/api";

export async function getSalesOrders(params) {
  const { data } = await api.get("/sales-orders", { params });
  return { items: data.data, meta: data.meta ?? null };
}

export async function getSalesOrder(id) {
  const { data } = await api.get(`/sales-orders/${id}`);
  return data.data;
}

export async function createSalesOrder(payload) {
  const { data } = await api.post("/sales-orders", cleanPayload(payload));
  return data;
}

export async function confirmSalesOrder(id) {
  const { data } = await api.post(`/sales-orders/${id}/confirm`);
  return data;
}

function cleanPayload(payload) {
  return {
    customer_id: payload.customer_id,
    ordered_at: payload.ordered_at,
    notes: payload.notes?.trim() || null,
    items: payload.items.map((item) => ({
      product_id: item.product_id,
      quantity_ordered: item.quantity_ordered,
    })),
  };
}
