const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const BASE = API_URL + "/api";

export const SOCKET_URL = API_URL;

const refreshAccessToken = async () => {
  const res = await fetch(BASE + "/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: localStorage.getItem("refreshToken") })
  });

  if (!res.ok) {
    localStorage.clear();
    window.location.href = "/login";
    return false;
  }

  const data = await res.json();
  localStorage.setItem("accessToken", data.accessToken);
  return true;
};

const request = async (path, options = {}) => {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("accessToken");
  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  let res = await fetch(BASE + path, { ...options, headers });

  if (res.status === 401 && token && localStorage.getItem("refreshToken")) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      headers.Authorization = "Bearer " + localStorage.getItem("accessToken");
      res = await fetch(BASE + path, { ...options, headers });
    }
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
};

export const get = (path) => request(path);
export const post = (path, body) => request(path, { method: "POST", body: JSON.stringify(body) });
export const put = (path, body) => request(path, { method: "PUT", body: JSON.stringify(body) });
export const del = (path) => request(path, { method: "DELETE" });
