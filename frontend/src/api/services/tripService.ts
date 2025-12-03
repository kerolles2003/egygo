import { apiClient } from '../client';
import type { ApiResponse, PaginatedResponse, Trip } from '../../types';

export const tripService = {
    estimateTrip: async (data: any) => {
        const response = await apiClient.post<ApiResponse<any>>('/trips/estimate', data);
        return response.data;
    },

    createTrip: async (data: any) => {
        const response = await apiClient.post<ApiResponse<Trip>>('/tourist/trips', data);
        return response.data;
    },

    getTripGuides: async (tripId: string, params?: any) => {
        const response = await apiClient.get<PaginatedResponse<any>>(`/tourist/trips/${tripId}/guides`, { params });
        return response.data;
    },

    selectGuide: async (tripId: string, guideId: string) => {
        const response = await apiClient.post<ApiResponse<Trip>>(`/tourist/trips/${tripId}/select-guide`, { guideId });
        return response.data;
    },

    getAllTrips: async (params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Trip>>('/trips', { params });
        return response.data;
    },

    getTripById: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Trip>>(`/trips/${id}`);
        return response.data;
    },
};
