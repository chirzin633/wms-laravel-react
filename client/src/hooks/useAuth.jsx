import { useState } from "react";
import { clearAuth, getStoredUser } from "../lib/storage";
import { replace, useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useAuth() {
  const [user] = useState(() => getStoredUser());
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // logout sementara
  const logoutMutation = useMutation({
    mutationFn: async () => {},
    onSettled: () => {
      clearAuth();
      queryClient.clear();
      navigate("/login", { replace: true });
    },
  });

  return {
    user,
    isAuthenticated: Boolean(user),
    canWriteMaster: user?.role === "admin",
    canOperate: ["staff", "admin"].includes(user?.role),
    isAdmin: user?.role === "admin",
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  };
}
