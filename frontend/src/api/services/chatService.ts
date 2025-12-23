import { apiClient } from '../client';
import type { ApiResponse } from '../../types';

export interface ChatMessage {
    _id: string;
    trip: string;
    sender: {
        user: string;
        role: 'tourist' | 'guide';
    };
    receiver: {
        user: string;
        role: 'tourist' | 'guide';
    };
    message: string;
    createdAt: string;
}

export interface ChatHistoryResponse {
    messages: ChatMessage[];
    total: number;
    limit: number;
    skip: number;
}

export interface ChatAccessResponse {
    canAccess: boolean;
    tripId?: string;
    reason?: string;
}

export const chatService = {
    /**
     * Get chat message history for a trip
     */
    getMessages: async (tripId: string, limit = 100, skip = 0): Promise<ApiResponse<ChatHistoryResponse>> => {
        const response = await apiClient.get<ApiResponse<ChatHistoryResponse>>(
            `/chat/${tripId}/messages`,
            { params: { limit, skip } }
        );
        return response.data;
    },

    /**
     * Check if user can access chat for a trip
     */
    checkAccess: async (tripId: string): Promise<ApiResponse<ChatAccessResponse>> => {
        const response = await apiClient.get<ApiResponse<ChatAccessResponse>>(
            `/chat/${tripId}/access`
        );
        return response.data;
    },
};
