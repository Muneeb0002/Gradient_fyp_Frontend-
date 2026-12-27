import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { Platform } from "react-native";

// const baseURL = process.env.EXPO_PUBLIC_BASE_URL 
//   ? `${process.env.EXPO_PUBLIC_BASE_URL.replace(/\/$/, '')}/api` 
//   : (Platform.OS === "android" ? "http://192.168.1.3:4000/api" : "http://localhost:4000/api");

// const api = axios.create({
//   baseURL,
//   timeout: 15000,
// });


const api = axios.create({
  baseURL:
    Platform.OS === "android"
      ? "http://192.168.137.121:7000/api"
      : "http://192.168.137.121:7000/api",
  timeout: 15000,
});

api.interceptors.request.use(
  async (config) => {
    console.log(
      `[API Request] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
    );
    try {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log(
        "Interceptors: Storage not ready, sending request without token",
      );
    }
    return config;
  },
  (error) => {
    console.error("[API Request Error]", error?.message || error);
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    console.log(
      `[API Response] ${response.status} from ${response.config.url}`,
    );
    return response;
  },
  (error) => {
    console.error(
      `[API Error] ${error?.config?.url || "request"}:`,
      error?.code === "ECONNABORTED"
        ? "Connection timed out"
        : error?.message || error,
    );
    return Promise.reject(error);
  },
);

export default api;
