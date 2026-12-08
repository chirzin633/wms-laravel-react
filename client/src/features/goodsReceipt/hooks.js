import * as grApi from "./api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../lib/constants";

export function useGoodsReceipts(params) {
  return useQuery({
    queryKey: queryKeys.goodsReceipts(params),
    queryFn: () => grApi.getGoodsReceipts(params),
    placeholderData: (prev) => prev,
  });
}

export function useCreateGoodsReceipt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: grApi.createGoodsReceipt,
    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({ queryKey: ["goods-receipts"] });
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
      queryClient.invalidateQueries({
        queryKey: ["purchase-orders", String(payload.purchase_order_id)],
      });
      queryClient.invalidateQueries({ queryKey: ["stocks"] });
      queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
