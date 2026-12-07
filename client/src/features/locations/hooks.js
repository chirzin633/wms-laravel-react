import * as locationApi from "./api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const locationKeys = {
  list: (warehouseId, params) => [
    "warehouses",
    warehouseId,
    "locations",
    params,
  ],
};

export function useLocations(warehouseId, params) {
  return useQuery({
    queryKey: locationKeys.list(warehouseId, params),
    queryFn: () => locationApi.getLocations(warehouseId, params),
    enabled: Boolean(warehouseId),
    placeholderData: (prev) => prev,
  });
}

export function useCreateLocation(warehouseId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => locationApi.createLocation(warehouseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["warehouses", warehouseId, "locations"],
      });
    },
  });
}

export function useUpdateLocation(warehouseId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => locationApi.updateLocation(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["warehouses", warehouseId, "locations"],
      });
    },
  });
}

export function useDeleteLocation(warehouseId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: locationApi.deleteLocation,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["warehouses", warehouseId, "locations"],
      });
    },
  });
}
