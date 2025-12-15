import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "https://backend.dalstores.com.ng/api"; // ✅ Replace with your actual API endpoint

// Base Axios instance
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// 🔐 Attach token to every request if available
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem("accessToken"); // stored after login
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🚫 Handle 401 Unauthorized responses
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response && error.response.status === 401) {
      console.warn("Session expired. Please log in again.");
      // Optionally clear token
      await AsyncStorage.removeItem("accessToken");
      // You could trigger logout logic here if needed
    }
    return Promise.reject(error);
  }
);

export const getAuthConfig = async () => {
  const token = await AsyncStorage.getItem("accessToken");
  return {
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : undefined,
    },
  };
};

export const getAuthConfigMultipart = async () => {
  const token = await AsyncStorage.getItem("accessToken");
  return {
    headers: {
      "Content-Type": "multipart/form-data",
      Authorization: token ? `Bearer ${token}` : undefined,
    },
  };
};

export default axiosInstance;
