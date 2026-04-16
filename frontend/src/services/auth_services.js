import api from "../utils/axiosInstance";

export const loginAPI = async (payload) => {
  try {
    console.log(payload);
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

export const sendOTP_API = async (payload) => {
  try {
    const response = await api.post("/auth/sendOTP", payload);
    return response;
  } catch (error) {
    console.log("send otp api error", error);
    throw error;
  }
};
export const verifyOTP_API = async (payload) => {
  try {
    console.log(payload);
    const tempToken = localStorage.getItem("tempToken");
    console.log(tempToken);
    const response = await api.post("/auth/verifyOTP", payload, {
      headers: {
        Authorization: `Bearer ${tempToken}`,
      },
    });
    return response;
  } catch (error) {
    console.log("verify OTP api error", error);
    throw error;
  }
};
export const resetPassword_API = async (password) => {
  try {
    console.log(password);
    const tempToken = localStorage.getItem("tempToken");
    console.log(tempToken);
    const response = await api.post("/auth/reset_password", password, {
      headers: {
        Authorization: `Bearer ${tempToken}`,
      },
    });
    return response;
  } catch (error) {
    console.log("verify OTP api error", error);
    throw error;
  }
};
