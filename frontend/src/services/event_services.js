import api from "../utils/axiosInstance";

export const createEventAPI = async (formData) => {
  try {
    const response = await api.post(`/event`, formData);
    return response;
  } catch (error) {
    console.log("createEvent API Error:", error);
    throw error;
  }
};

export const fetchEventAPI = async (params) => {
  try {
    const response = await api.get(`/event`, { params });
    return response;
  } catch (error) {
    console.log("fetch EventAPI error", error);
    throw error;
  }
};
export const fetchSingleEventAPI = async (id) => {
  try {
    const response = await api.get(`/event/${id}`);
    return response.data;
  } catch (error) {
    console.log(error);
  }
};

export const updateEventAPI = async (id, formData) => {
  try {
    // console.log(id, formData);
    const response = await api.put(`/event/${id}/update`, formData);
    return response;
  } catch (error) {
    console.log("update eventAPI error", error);
    throw error;
  }
};

export const fetchImagesAPI = async () => {
  try {
    const response = await api.get(`/event/images`);
    // console.log(response);
    return response;
  } catch (error) {
    console.log("fetchImagesAPI error", error);
    throw error;
  }
};

export const deleteImageAPI = async (data) => {
  try {
    const response = await api.delete(`/event/image`, {
      data, // ✅ important
    });
    return response;
  } catch (error) {
    console.log("deleteImageAPI error", error);
    throw error;
  }
};
export const deleteAllImagesAPI = async (data) => {
  try {
    // console.log(data)
    const response = await api.delete(`/event/deleteImagebycategory`, {
      data,
    });
    return response;
  } catch (error) {
    console.log("deleteImageAPI error", error);
    throw error;
  }
};

export const deleteAPI = async (id) => {
  try {
    const response = await api.delete(`/event/${id}/delete`);
    return response;
  } catch (error) {
    console.log("delete API error", error);
    throw error;
  }
};
