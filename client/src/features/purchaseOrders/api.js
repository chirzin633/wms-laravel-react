import { api } from "../../lib/api";

export async function getPurchaseOrders(params) {
  const { data } = await api.get("/purchase-orders", { params });
  return { items: data.data, meta: data.meta ?? null };
}

export async function getPurchaseOrder(id) {
  const { data } = await api.get(`/purchase-orders/${id}`);
  return data.data;
}

export async function createPurchaseOrder(payload) {
  const { data } = await api.post("/purchase-orders", cleanPayload(payload));
  return data;
}

export async function approvePurchaseOrder(id) {
  const { data } = await api.post(`/purchase-orders/${id}/approve`);
  return data;
}

function cleanPayload(payload) {
  return {
    supplier_id: payload.supplier_id,
    ordered_at: payload.ordered_at,
    expected_at: payload.expected_at?.trim() || null,
    notes: payload.notes?.trim() || null,
    items: payload.items.map((item) => ({
      product_id: item.product_id,
      quantity_ordered: item.quantity_ordered,
      unit_price: item.unit_price,
    })),
  };
}
