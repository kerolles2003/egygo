import { apiClient } from '../client';
import type { ApiResponse, PaginatedResponse, Guide, Trip, GuideDocument } from '../../types';

export const guideService = {
    applyAsGuide: async (formData: FormData) => {
        const response = await apiClient.post<ApiResponse<void>>('/guide/apply', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    getProfile: async () => {
        const response = await apiClient.get<ApiResponse<Guide>>('/guide/profile');
        return response.data;
    },

    updateProfile: async (data: any) => {
        const response = await apiClient.put<ApiResponse<Guide>>('/guide/profile', data);
        return response.data;
    },

    getDocuments: async () => {
        const response = await apiClient.get<ApiResponse<GuideDocument[]>>('/guide/documents');
        return response.data;
    },

    uploadDocument: async (formData: FormData) => {
        const response = await apiClient.post<ApiResponse<GuideDocument>>('/guide/documents', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    deleteDocument: async (documentId: string) => {
        const response = await apiClient.delete<ApiResponse<void>>(`/guide/documents/${documentId}`);
        return response.data;
    },

    getTrips: async () => {
        const response = await apiClient.get<PaginatedResponse<Trip>>('/guide/trips');
        return response.data;
    },

    getTrip: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Trip>>(`/guide/trips/${id}`);
        return response.data;
    },

    acceptTrip: async (id: string) => {
        const response = await apiClient.put<ApiResponse<void>>(`/guide/trips/${id}/accept`);
        return response.data;
    },

    rejectTrip: async (id: string) => {
        const response = await apiClient.put<ApiResponse<void>>(`/guide/trips/${id}/reject`);
        return response.data;
    },

    completeTrip: async (id: string) => {
        const response = await apiClient.put<ApiResponse<void>>(`/guide/trips/${id}/complete`);
        return response.data;
    },

    cancelTrip: async (id: string) => {
        const response = await apiClient.put<ApiResponse<void>>(`/guide/trips/${id}/cancel`);
        return response.data;
    },

    proposeChange: async (id: string, data: any) => {
        const response = await apiClient.put<ApiResponse<void>>(`/guide/trips/${id}/propose-change`, data);
        return response.data;
    },

    // Public Guide Routes
    getPublicGuide: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Guide>>(`/guides/${id}`);
        return response.data;
    },

    // Authenticated Guide Routes (Alternative/New)
    createOrUpdateProfile: async (data: any) => {
        const response = await apiClient.post<ApiResponse<Guide>>('/guides/me/profile', data);
        return response.data;
    },

    getOwnProfile: async () => {
        const response = await apiClient.get<ApiResponse<Guide>>('/guides/me');
        return response.data;
    },

    uploadGuideDocumentById: async (id: string, formData: FormData) => {
        const response = await apiClient.post<ApiResponse<GuideDocument>>(`/guides/${id}/documents`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    getIncomingCalls: async () => {
        const response = await apiClient.get<ApiResponse<any[]>>('/guide/calls/incoming');
        return response.data;
    },

    joinCall: async (callId: string) => {
        const response = await apiClient.get<ApiResponse<any>>(`/calls/${callId}/join`);
        return response.data;
    },

    // Gallery methods
    uploadGalleryImages: async (formData: FormData) => {
        const response = await apiClient.post<ApiResponse<Guide>>('/guide/gallery', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data;
    },

    deleteGalleryImage: async (imageId: string) => {
        const response = await apiClient.delete<ApiResponse<Guide>>(`/guide/gallery/${imageId}`);
        return response.data;
    },

    // Review methods
    getGuideReviews: async (guideId: string, page = 1, limit = 20) => {
        const response = await apiClient.get<ApiResponse<any>>(`/reviews/guide/${guideId}?page=${page}&limit=${limit}`);
        return response.data;
    },

    getGuideReviewStats: async (guideId: string) => {
        const response = await apiClient.get<ApiResponse<any>>(`/reviews/guide/${guideId}/stats`);
        return response.data;
    },

    createReview: async (data: any) => {
        const response = await apiClient.post<ApiResponse<any>>('/reviews', data);
        return response.data;
    },

    updateReview: async (reviewId: string, data: any) => {
        const response = await apiClient.put<ApiResponse<any>>(`/reviews/${reviewId}`, data);
        return response.data;
    },

    deleteReview: async (reviewId: string) => {
        const response = await apiClient.delete<ApiResponse<void>>(`/reviews/${reviewId}`);
        return response.data;
    },

    addReviewResponse: async (reviewId: string, text: string) => {
        const response = await apiClient.post<ApiResponse<any>>(`/reviews/${reviewId}/response`, { text });
        return response.data;
    },

    markReviewHelpful: async (reviewId: string) => {
        const response = await apiClient.post<ApiResponse<any>>(`/reviews/${reviewId}/helpful`);
        return response.data;
    },

    getTripReview: async (tripId: string) => {
        const response = await apiClient.get<ApiResponse<any>>(`/reviews/trip/${tripId}`);
        return response.data;
    },

    getMyReviews: async (page = 1, limit = 20) => {
        const response = await apiClient.get<ApiResponse<any>>(`/reviews/my-reviews?page=${page}&limit=${limit}`);
        return response.data;
    },
};
