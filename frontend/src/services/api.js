const API_URL = import.meta.env.VITE_API_URL || "";

export function assetUrl(path) {
  if (!path || /^https?:\/\//i.test(path)) return path || "";
  return API_URL ? new URL(path, `${API_URL.replace(/\/+$/, "")}/`).href : path;
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (options.body && !isFormData && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (options.method && options.method !== "GET") headers.set("X-Portfolio-Request", "1");

  const response = await fetch(`${API_URL}/api${path}`, {
    credentials: "include",
    ...options,
    headers
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || "Something went wrong. Please try again.");
    error.status = response.status;
    error.errors = result.errors;
    throw error;
  }
  return result;
}

export async function uploadFile(kind, file, extra = {}) {
  const body = new FormData();
  body.append("file", file);
  Object.entries(extra).forEach(([key, value]) => body.append(key, value));
  return api(`/uploads/${kind}`, { method: "POST", body });
}
