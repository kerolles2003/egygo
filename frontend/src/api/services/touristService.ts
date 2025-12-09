import { apiClient } from '../client';
import type {
    ApiResponse,
    PaginatedResponse,
    Guide,
    Trip,
    Attraction,
    CreateTripRequest,
    CreateTripResponse,
    GetGuidesResponse,
    SelectGuideResponse
} from '../../types';

export const touristService = {
    getProfile: async () => {
        const response = await apiClient.get<ApiResponse<any>>('/tourist/profile');
        return response.data;
    },

    updateProfile: async (formData: FormData) => {
        const response = await apiClient.put<ApiResponse<any>>('/tourist/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    getAttractions: async (params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Attraction>>('/tourist/attractions', { params });
        return response.data;
    },

    getAttraction: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Attraction>>(`/tourist/attractions/${id}`);
        return response.data;
    },

    getGuides: async (params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Guide>>('/tourist/guides', { params });
        return response.data;
    },

    getGuide: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Guide>>(`/tourist/guides/${id}`);
        return response.data;
    },

    getTripGuides: async (tripId: string, params?: any) => {
        // Strict Role Check on Frontend
        const userStr = localStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            if (user.role !== 'tourist' && user.role !== 'admin') {
                throw {
                    response: {
                        status: 403,
                        data: {
                            message: 'Only tourists can search for guides.'
                        }
                    }
                };
            }
        }

        const response = await apiClient.get<GetGuidesResponse>(`/tourist/trips/${tripId}/guides`, { params });
        return response.data;
    },

    selectGuide: async (tripId: string, guideId: string) => {
        const response = await apiClient.post<SelectGuideResponse>(`/tourist/trips/${tripId}/select-guide`, { guideId });
        return response.data;
    },

    createTrip: async (data: CreateTripRequest) => {
        const response = await apiClient.post<CreateTripResponse>('/tourist/trips', data);
        return response.data;
    },

    getTrips: async () => {
        const response = await apiClient.get<PaginatedResponse<Trip>>('/tourist/trips');
        return response.data;
    },

    getTrip: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Trip>>(`/tourist/trips/${id}`);
        return response.data;
    },

    cancelTrip: async (id: string) => {
        const response = await apiClient.put<ApiResponse<void>>(`/tourist/trips/${id}/cancel`);
        return response.data;
    },

    acceptProposal: async (id: string) => {
        const response = await apiClient.put<ApiResponse<void>>(`/tourist/trips/${id}/accept-proposal`);
        return response.data;
    },

    rejectProposal: async (id: string, reason?: string) => {
        const response = await apiClient.put<ApiResponse<void>>(`/tourist/trips/${id}/reject-proposal`, { reason });
        return response.data;
    },

    reviewTrip: async (id: string, data: { rating: number; comment: string }) => {
        const response = await apiClient.post<ApiResponse<void>>(`/tourist/trips/${id}/review`, data);
        return response.data;
    },

    convertCallToTrip: async (callId: string, data: any) => {
        const response = await apiClient.post<ApiResponse<Trip>>(`/tourist/calls/${callId}/convert-to-trip`, data);
        return response.data;
    },
};
