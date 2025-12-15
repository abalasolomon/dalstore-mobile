// axiosConfig.js
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config/apiConfig";

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ✅ Use async interceptor for token injection
axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      const userInfo = await AsyncStorage.getItem("userInfo");
      const parsed = userInfo ? JSON.parse(userInfo) : null;
      if (parsed?.access) {
        config.headers.Authorization = `Bearer ${parsed.access}`;
      }
    } catch (error) {
      console.warn("Error reading token from storage:", error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Handle unauthorized (401)
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await AsyncStorage.removeItem("userInfo");
        // Instead of window redirect, just throw so app can handle it
        console.warn("Unauthorized: token cleared. Please log in again.");
      } catch (err) {
        console.error("Error clearing storage:", err);
      }
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
export { axiosInstance as axios };
