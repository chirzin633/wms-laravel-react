import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../../lib/constants";
import * as dashboardApi from "./api";

export function useDashboard(days = 7) {
  return useQuery({
    queryKey: queryKeys.dashboard(days),
    queryFn: () => dashboardApi.getDashboard({ days }),
    staleTime: 30 * 1000,
    placeholderData: (prev) => prev,
  });
}
