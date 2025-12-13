import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const instance = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

export default instance;
