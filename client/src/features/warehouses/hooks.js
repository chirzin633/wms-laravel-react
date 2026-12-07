import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../lib/constants";
import * as warehouseApi from "./api";

export function useWarehouses() {
  return useQuery({
    queryKey: queryKeys.warehouses,
    queryFn: warehouseApi.getWarehouses,
  });
}

export function useWarehouse(id) {
  return useQuery({
    queryKey: ["warehouses", "detail", id],
    queryFn: () => warehouseApi.getWarehouse(id),
    enabled: Boolean(id),
  });
}
