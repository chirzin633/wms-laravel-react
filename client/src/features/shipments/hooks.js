import { queryKeys } from "../../lib/constants";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as shipmentApi from "./api";

export function useShipments(params) {
  return useQuery({
    queryKey: queryKeys.shipments(params),
    queryFn: () => shipmentApi.getShipments(params),
    placeholderData: (prev) => prev,
  });
}

export function useShipment(id) {
  return useQuery({
    queryKey: queryKeys.shipment(id),
    queryFn: () => shipmentApi.getShipment(id),
    enabled: Boolean(id),
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: shipmentApi.createShipment,
    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({ queryKey: ["shipments"] });
      queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
      queryClient.invalidateQueries({
        queryKey: ["sales-orders", String(payload.sales_order_id)],
      });
      queryClient.invalidateQueries({ queryKey: ["stocks"] });
      queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
