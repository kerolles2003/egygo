import { apiClient } from '../client';
import type { ApiResponse } from '../../types';

export const callService = {
    initiateCall: async (tripId: string) => {
        const response = await apiClient.post<ApiResponse<any>>(`/trips/${tripId}/calls/initiate`);
        return response.data;
    },

    joinCall: async (callId: string) => {
        const response = await apiClient.get<ApiResponse<any>>(`/calls/${callId}/join`);
        return response.data;
    },

    getCallToken: async (callId: string) => {
        const response = await apiClient.get<ApiResponse<{ token: string; channelName: string; uid: number }>>(`/calls/${callId}/token`);
        return response.data;
    },

    endCall: async (callId: string, data?: { endReason: string; summary?: string; negotiatedPrice?: number; agreedToTerms?: boolean }) => {
        const response = await apiClient.post<ApiResponse<void>>(`/calls/${callId}/end`, data);
        return response.data;
    },

    getActiveCalls: async () => {
        const response = await apiClient.get<ApiResponse<any[]>>('/calls/active');
        return response.data;
    },

    getCallSession: async (callId: string) => {
        const response = await apiClient.get<ApiResponse<any>>(`/calls/${callId}`);
        return response.data;
    },
};
