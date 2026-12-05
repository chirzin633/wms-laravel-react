import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../lib/constants";
import * as productApi from "./api";

export function useProducts(params) {
  return useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () => productApi.getProducts(params),
    placeholderData: (prev) => prev,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => productApi.getProduct(id),
    enabled: Boolean(id),
  });
}

export function useProductQr(id) {
  return useQuery({
    queryKey: ["products", id, "qr"],
    queryFn: () => productApi.getProductQr(id),
    enabled: Boolean(id),
  });
}

export function useProductStockSummary(id) {
  return useQuery({
    queryKey: ["products", "summary", id],
    queryFn: () => productApi.getProductStockSummary(id),
    enabled: Boolean(id),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: productApi.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => productApi.updateProduct(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.product(id) });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: productApi.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}
