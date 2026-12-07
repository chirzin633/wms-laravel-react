import { useQuery } from "@tanstack/react-query";
import * as movementApi from "./api";

export function useStockMovements(params) {
  return useQuery({
    queryKey: ["stock-movements", params],
    queryFn: () => movementApi.getStockMovements(params),
    placeholderData: (prev) => prev,
  });
}
