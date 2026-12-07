import * as stockApi from "./api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const stockKeys = {
  list: (params) => ["stocks", params],
  summary: (productId) => ["stocks", "summary", productId],
};

export function useStocks(params) {
  return useQuery({
    queryKey: stockKeys.list(params),
    queryFn: () => stockApi.getStocks(params),
    placeholderData: (prev) => prev,
  });
}

export function useStockSummary(productId) {
  return useQuery({
    queryKey: stockKeys.summary(productId),
    queryFn: () => stockApi.getStockSummary(productId),
    enabled: Boolean(productId),
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: stockApi.adjustStock,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stocks"] });
      queryClient.invalidateQueries({ queryKey: ["stock-movements"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
