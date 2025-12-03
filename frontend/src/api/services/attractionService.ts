import { apiClient } from '../client';
import type { ApiResponse, PaginatedResponse, Attraction } from '../../types';

export const attractionService = {
    getAllAttractions: async (params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Attraction>>('/attractions', { params });
        return response.data;
    },

    getAttractionById: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Attraction>>(`/attractions/${id}`);
        return response.data;
    },

    bookFromPlanner: async (id: string, data: any) => {
        const response = await apiClient.post<ApiResponse<void>>(`/attractions/${id}/book-from-planner`, data);
        return response.data;
    },
};
