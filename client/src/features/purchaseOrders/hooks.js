import * as poApi from "./api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../lib/constants";

export function usePurchaseOrders(params) {
  return useQuery({
    queryKey: queryKeys.purchaseOrders(params),
    queryFn: () => poApi.getPurchaseOrders(params),
    placeholderData: (prev) => prev,
  });
}

export function usePurchaseOrder(id) {
  return useQuery({
    queryKey: queryKeys.purchaseOrder(id),
    queryFn: () => poApi.getPurchaseOrder(id),
    enabled: Boolean(id),
  });
}

export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: poApi.createPurchaseOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
    },
  });
}

export function useApprovePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: poApi.approvePurchaseOrder,
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
      queryClient.invalidateQueries({ queryKey: ["purchase-orders", id] });
      queryClient.invalidateQueries({ queryKey: ["goods-receipts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
