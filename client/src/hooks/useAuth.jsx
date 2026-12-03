import { useState } from "react";
import { clearAuth, getStoredUser } from "../lib/storage";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logoutApi } from "../features/auth/api";
import { ROLES } from "../lib/constants";

export function useAuth() {
  const [user] = useState(() => getStoredUser());
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSettled: () => {
      clearAuth();
      queryClient.clear();
      navigate("/login", { replace: true });
    },
  });

  return {
    user,
    isAuthenticated: Boolean(user),
    canWriteMaster: user?.role === ROLES.ADMIN,
    canOperate: [ROLES.STAFF, ROLES.ADMIN].includes(user?.role),
    isAdmin: user?.role === ROLES.ADMIN,
    logout: () => logoutMutation.mutate(),
    isLoggingOut: logoutMutation.isPending,
  };
}
