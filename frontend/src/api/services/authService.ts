import { apiClient } from '../client';
import type { AuthResponse, LoginRequest, RegisterRequest, User, ApiResponse } from '../../types';

export const authService = {
    register: async (data: RegisterRequest) => {
        const response = await apiClient.post<AuthResponse>('/auth/register', data);
        return response.data;
    },

    verifyOTP: async (data: { email: string; otp: string }) => {
        const response = await apiClient.post<ApiResponse<void>>('/auth/verify-otp', data);
        return response.data;
    },

    resendOTP: async (data: { email: string }) => {
        const response = await apiClient.post<ApiResponse<void>>('/auth/resend-otp', data);
        return response.data;
    },

    login: async (data: LoginRequest) => {
        const response = await apiClient.post<AuthResponse>('/auth/login', data);
        return response.data;
    },

    logout: async (refreshToken: string) => {
        const response = await apiClient.post<ApiResponse<void>>('/auth/logout', { refreshToken });
        return response.data;
    },

    refreshToken: async (refreshToken: string) => {
        const response = await apiClient.post<{ success: boolean; accessToken: string }>('/auth/refresh', { refreshToken });
        return response.data;
    },

    getMe: async () => {
        const response = await apiClient.get<ApiResponse<User>>('/auth/me');
        return response.data;
    },

    changePassword: async (data: any) => {
        const response = await apiClient.put<ApiResponse<void>>('/auth/change-password', data);
        return response.data;
    },
};
