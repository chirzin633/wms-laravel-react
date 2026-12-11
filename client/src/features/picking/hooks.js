import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../lib/constants";
import * as pickingApi from "./api";

export function usePickingList(salesOrderId) {
  return useQuery({
    queryKey: queryKeys.pickingList(salesOrderId),
    queryFn: () => pickingApi.getPickingListBySalesOrder(salesOrderId),
    enabled: Boolean(salesOrderId),
  });
}

export function usePickItems(salesOrderId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ pickingListId, payload }) =>
      pickingApi.pickItems(pickingListId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.salesOrder(salesOrderId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.pickingList(salesOrderId),
      });
      queryClient.invalidateQueries({ queryKey: ["stocks"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useLookupProduct() {
  return useMutation({
    mutationFn: pickingApi.lookupProductBySku,
  });
}

export function useLookupLocation() {
  return useMutation({
    mutationFn: pickingApi.lookupLocationByCode,
  });
}
