import { apiClient } from '../client';
import type { ApiResponse, EndCallResponse } from '../../types';

export const callService = {
    // Initiate is now in tripService as it is trip-centric

    joinCall: async (callId: string) => {
        const response = await apiClient.get<ApiResponse<any>>(`/calls/${callId}/join`);
        return response.data;
    },

    getCallToken: async (callId: string) => {
        const response = await apiClient.get<ApiResponse<{ token: string; channelName: string; uid: number }>>(`/calls/${callId}/token`);
        return response.data;
    },

    // Step 5: End Call (with negotiation)
    endCall: async (callId: string, data: { endReason: string; summary?: string; negotiatedPrice?: number; agreedToTerms?: boolean }) => {
        const response = await apiClient.post<EndCallResponse>(`/calls/${callId}/end`, data);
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
