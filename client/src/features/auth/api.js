import { api } from "../../lib/api";

export async function loginApi(payload) {
  const { data } = await api.post("/auth/login", payload);
  return data.data;
}

export async function getProfileApi() {
  const { data } = await api.get("/auth/me");
  return data.data;
}

export async function logoutApi() {
  const { data } = await api.post("/auth/logout");
  return data.data;
}
