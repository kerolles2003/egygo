import { apiClient } from '../client';
import type { ApiResponse, PaginatedResponse, Guide, GuideDocument, Attraction } from '../../types';

export const adminService = {
    getPendingGuides: async (params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Guide>>('/admin/guides/pending', { params });
        return response.data;
    },

    getGuideDetails: async (guideId: string) => {
        const response = await apiClient.get<ApiResponse<Guide>>(`/admin/guides/${guideId}`);
        return response.data;
    },

    getGuideDocuments: async (guideId: string) => {
        const response = await apiClient.get<ApiResponse<GuideDocument[]>>(`/admin/guides/${guideId}/documents`);
        return response.data;
    },

    verifyGuideDocument: async (guideId: string, data: { documentId: string; status: 'approved' | 'rejected'; note?: string }) => {
        const response = await apiClient.put<ApiResponse<void>>(`/admin/guides/${guideId}/verify`, data);
        return response.data;
    },

    createAttraction: async (data: any) => {
        const response = await apiClient.post<ApiResponse<Attraction>>('/admin/attractions', data);
        return response.data;
    },

    updateAttraction: async (id: string, data: any) => {
        const response = await apiClient.put<ApiResponse<Attraction>>(`/admin/attractions/${id}`, data);
        return response.data;
    },

    deleteAttraction: async (id: string) => {
        const response = await apiClient.delete<ApiResponse<void>>(`/admin/attractions/${id}`);
        return response.data;
    },
};
