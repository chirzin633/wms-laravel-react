import { api } from "../../lib/api";

export async function getGoodsReceipts(params) {
  const { data } = await api.get("/goods-receipts", { params });
  return { items: data.data, meta: data.meta ?? null };
}

export async function createGoodsReceipt(payload) {
  const { data } = await api.post("/goods-receipts", cleanPayload(payload));
  return data;
}

function cleanPayload(payload) {
  return {
    purchase_order_id: payload.purchase_order_id,
    received_at: payload.received_at,
    notes: payload.notes?.trim() || null,
    items: payload.items
      // Hanya kirim item dengan quantity > 0
      .filter((item) => Number(item.quantity_received) > 0)
      .map((item) => ({
        product_id: item.product_id,
        location_id: item.location_id,
        quantity_received: item.quantity_received,
      })),
  };
}
