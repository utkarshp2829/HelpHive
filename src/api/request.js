import { API_URL } from "./config";

// Every call to our backend goes through here
export async function request(path, options = {}) {
  const response = await fetch(`${API_URL}/api${path}`, {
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
