import axios from 'axios';

import { API_BASE_URL as API_URL } from '../config';

export const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling and token refresh (simplified)
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // Handle 401 (Unauthorized) - could implement refresh token logic here
        if (error.response?.status === 401 && !originalRequest._retry) {
            // For now, just clear storage and redirect if needed, or handle refresh
            // originalRequest._retry = true;
            // ... refresh logic ...
        }

        return Promise.reject(error);
    }
);
