
import axios from "axios";

const BASE_URL = "https://nexadesk-ouni.onrender.com/api/";

const API = axios.create({
    baseURL: BASE_URL,
    timeout: 30000
});

const refreshAPI = axios.create({
    baseURL: BASE_URL,
    timeout: 30000
});

API.interceptors.request.use(
    (config) => {
        const isPublicEndpoint =
            config.url?.includes("accounts/login/") ||
            config.url?.includes("accounts/register/") ||
            config.url?.includes("accounts/token/refresh/");

        if (!isPublicEndpoint) {
            const token = localStorage.getItem("access");

            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
        }

        // Remove JSON content type for FormData requests.
        if (
            typeof FormData !== "undefined" &&
            config.data instanceof FormData
        ) {
            if (typeof config.headers.delete === "function") {
                config.headers.delete("Content-Type");
            } else {
                delete config.headers["Content-Type"];
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((promise) => {
        if (error) {
            promise.reject(error);
        } else {
            promise.resolve(token);
        }
    });

    failedQueue = [];
};

API.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (!originalRequest || error.response?.status !== 401) {
            return Promise.reject(error);
        }

        const isAuthEndpoint =
            originalRequest.url?.includes("accounts/login/") ||
            originalRequest.url?.includes("accounts/register/") ||
            originalRequest.url?.includes("accounts/token/refresh/");

        if (isAuthEndpoint || originalRequest._retry) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        const refreshToken = localStorage.getItem("refresh");

        if (!refreshToken) {
            localStorage.removeItem("access");
            localStorage.removeItem("refresh");
            localStorage.removeItem("user");

            window.location.href = "/login";

            return Promise.reject(error);
        }

        if (isRefreshing) {
            return new Promise((resolve, reject) => {
                failedQueue.push({ resolve, reject });
            }).then((newToken) => {
                originalRequest.headers.Authorization =
                    `Bearer ${newToken}`;

                return API(originalRequest);
            }).catch((refreshError) => {
                return Promise.reject(refreshError);
            });
        }

        isRefreshing = true;

        try {
            const response = await refreshAPI.post(
                "accounts/token/refresh/",
                {
                    refresh: refreshToken
                }
            );

            const newAccessToken = response.data.access;

            localStorage.setItem("access", newAccessToken);

            if (response.data.refresh) {
                localStorage.setItem(
                    "refresh",
                    response.data.refresh
                );
            }

            API.defaults.headers.common.Authorization =
                `Bearer ${newAccessToken}`;

            processQueue(null, newAccessToken);

            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return API(originalRequest);

        } catch (refreshError) {
            processQueue(refreshError, null);

            localStorage.removeItem("access");
            localStorage.removeItem("refresh");
            localStorage.removeItem("user");

            delete API.defaults.headers.common.Authorization;

            window.location.href = "/login";

            return Promise.reject(refreshError);

        } finally {
            isRefreshing = false;
        }
    }
);

export default API;
