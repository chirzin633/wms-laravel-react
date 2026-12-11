import { api } from "../../lib/api";

export async function getPickingListBySalesOrder(salesOrderId) {
  const { data } = await api.get(`/sales-orders/${salesOrderId}/picking-list`);
  return data.data;
}

export async function pickItems(pickingListId, payload) {
  const { data } = await api.post(
    `/picking-list/${pickingListId}/pick`,
    payload,
  );
  return data;
}

export async function lookupProductBySku(sku) {
  const { data } = await api.get("/products/lookup", { params: { sku } });
  return data.data;
}

export async function lookupLocationByCode(code) {
  const { data } = await api.get("/locations/lookup", { params: { code } });
  return data.data;
}
