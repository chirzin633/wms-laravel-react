import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as soApi from "./api";
import { queryKeys } from "../../lib/constants";

export function useSalesOrders(params) {
  return useQuery({
    queryKey: queryKeys.salesOrders(params),
    queryFn: () => soApi.getSalesOrders(params),
    placeholderData: (prev) => prev,
  });
}

export function useSalesOrder(id) {
  return useQuery({
    queryKey: queryKeys.salesOrder(id),
    queryFn: () => soApi.getSalesOrder(id),
    enabled: Boolean(id),
  });
}

export function useCreateSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: soApi.createSalesOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
    },
  });
}

export function useConfirmSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: soApi.confirmSalesOrder,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
      queryClient.invalidateQueries({ queryKey: ["sales-orders", String(id)] });
      queryClient.invalidateQueries({ queryKey: ["picking-lists"] });
      queryClient.invalidateQueries({ queryKey: ["stocks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
