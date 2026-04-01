import axios from "axios";
import { baseUrl } from "./baseURL";

// 🔹 Base API
const api = axios.create({
  baseURL: baseUrl,
  withCredentials: true, // if using cookies
});

// 🔹 Request Interceptor (Attach Token + Device ID)
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  const deviceId = localStorage.getItem("deviceId");

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  if (deviceId) {
    config.headers["x-device-id"] = deviceId;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // ❌ If refresh itself fails → stop
    if (originalRequest.url.includes("/auth/refresh-token")) {
      return Promise.reject(error);
    }

    // 🔥 If access token expired
    if (
      error.response?.status === 401 ||
      (error.response?.status === 403 && !originalRequest._retry)
    ) {
      originalRequest._retry = true;

      try {
        const deviceId = localStorage.getItem("deviceId");

        const res = await api.post("/auth/refresh-token", { deviceId });

        const newAccessToken = res.data.accessToken;

        // ✅ Save new token
        localStorage.setItem("accessToken", newAccessToken);

        // ✅ Update header and retry
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        // console.log("refresherror", refreshError);
        // console.log("Refresh failed → logout");

        // ❌ Clear storage
        localStorage.removeItem("accessToken");

        // optional: redirect
        window.location.href = "/login";

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
