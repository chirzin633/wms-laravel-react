import { api } from "./../../lib/api";

export async function getLocations(warehouseId, params) {
  const { data } = await api.get(`/warehouses/${warehouseId}/locations`, {
    params,
  });
  return { items: data.data, meta: data.meta ?? null };
}

export async function createLocation(warehouseId, payload) {
  const { data } = await api.post(
    `/warehouses/${warehouseId}/locations`,
    cleanPayload(payload),
  );
  return data;
}

export async function updateLocation(id, payload) {
  const { data } = await api.put(`/locations/${id}`, cleanPayload(payload));
  return data;
}

export async function deleteLocation(id) {
  const { data } = await api.delete(`/locations/${id}`);
  return data;
}

function cleanPayload(payload) {
  return {
    ...payload,
    zone: payload.zone?.trim() || null,
    rack: payload.rack?.trim() || null,
    bin: payload.bin?.trim() || null,
  };
}
