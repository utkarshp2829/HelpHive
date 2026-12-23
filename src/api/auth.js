import { API_URL } from "./config";

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}/api/auth${path}`, {
    ...options,
    credentials: "include", // send and accept the login cookie
    headers: { "Content-Type": "application/json" },
  });
  const result = await response.json();

  if (!response.ok) {
    const error = new Error(result.message);
    error.status = response.status;
    throw error;
  }

  return result.data;
}

export const registerUser = (details) =>
  request("/register", { method: "POST", body: JSON.stringify(details) });

export const loginUser = (details) =>
  request("/login", { method: "POST", body: JSON.stringify(details) });

export const logoutUser = () => request("/logout", { method: "POST" });

export async function fetchCurrentUser() {
  try {
    return await request("/me");
  } catch (error) {
    if (error.status === 401) return null; // not signed in, which is fine
    throw error;
  }
}
