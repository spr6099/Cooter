import api from "../utils/axiosInstance";

export const loginAPI = async (payload) => {
  try {
    const response = await api.post("/auth/login", payload);
    return response;
  } catch (error) {
    console.log("LoginAPI error", error);
    throw error.response?.data || "something went wrong";
  }
};
export const logoutAPI = async (deviceId) => {
  try {
    const response = await api.post("/auth/logout", deviceId);
    return response;
  } catch (error) {
    console.log(error);
    throw error.response?.data || "something went wrong";
  }
};
export const refreshTokenAPI = async (deviceId) => {
  try {
    const response = await api.post("/auth/refresh-token", deviceId);
    return response;
  } catch (error) {
    console.log(error);
    throw error.response?.data || "something went wrong";
  }
};
