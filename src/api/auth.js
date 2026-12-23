import { request } from "./request";

export const registerUser = (details) =>
  request("/auth/register", { method: "POST", body: JSON.stringify(details) });

export const loginUser = (details) =>
  request("/auth/login", { method: "POST", body: JSON.stringify(details) });

export const logoutUser = () => request("/auth/logout", { method: "POST" });

export async function fetchCurrentUser() {
  try {
    return await request("/auth/me");
  } catch (error) {
    if (error.status === 401) return null; // not signed in, which is fine
    throw error;
  }
}
