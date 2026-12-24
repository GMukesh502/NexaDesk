
import axios from "axios";

const API = axios.create({
    baseURL: "https://nexadesk-ouni.onrender.com/api/",
    timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
});

API.interceptors.request.use(
    (config) => {

        const isPublicEndpoint =
            config.url?.includes("accounts/login/") ||
            config.url?.includes("accounts/register/");

        if (!isPublicEndpoint) {
            const token = localStorage.getItem("access");

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default API;
