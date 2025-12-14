import { apiClient } from '../client';
import type {
    ApiResponse,
    PaginatedResponse,
    Trip,
    CreateTripRequest,
    CreateTripResponse,
    GetGuidesResponse,
    SelectGuideResponse,
    InitiateCallResponse
} from '../../types';

export const tripService = {
    estimateTrip: async (data: any) => {
        const response = await apiClient.post<ApiResponse<any>>('/trips/estimate', data);
        return response.data;
    },

    // Step 1: Create Trip (No Guide)
    createTrip: async (data: CreateTripRequest) => {
        const response = await apiClient.post<CreateTripResponse>('/tourist/trips', data);
        return response.data;
    },

    // Step 2: Get Compatible Guides
    getTripGuides: async (tripId: string, params?: { language?: string; maxDistanceKm?: number; page?: number; limit?: number }) => {
        // Strict Role Check on Frontend
        const userStr = localStorage.getItem('user');
        if (userStr) {
            const user = JSON.parse(userStr);
            console.log('[Frontend Debug] Current User Role:', user.role);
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
        console.log('GUIDES API RESPONSE', response.data);
        return response.data;
    },

    // Step 3: Select Guide
    selectGuide: async (tripId: string, guideId: string) => {
        const response = await apiClient.post<SelectGuideResponse>(`/tourist/trips/${tripId}/select-guide`, { guideId });
        return response.data;
    },

    // Step 4: Initiate Call
    initiateCall: async (tripId: string) => {
        const response = await apiClient.post<InitiateCallResponse>(`/trips/${tripId}/calls/initiate`);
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

    // Guide Actions
    getGuideTrips: async (params?: { status?: string; page?: number; limit?: number }) => {
        const response = await apiClient.get<PaginatedResponse<Trip>>('/guide/trips', { params });
        return response.data;
    },

    getGuideTripById: async (tripId: string) => {
        const response = await apiClient.get<ApiResponse<Trip>>(`/guide/trips/${tripId}`);
        return response.data;
    },

    acceptTrip: async (tripId: string) => {
        const response = await apiClient.put<ApiResponse<Trip>>(`/guide/trips/${tripId}/accept`);
        return response.data;
    },

    rejectTrip: async (tripId: string, reason: string) => {
        const response = await apiClient.put<ApiResponse<Trip>>(`/guide/trips/${tripId}/reject`, { reason });
        return response.data;
    },

    // Payment: Create Stripe Checkout Session
    createCheckoutSession: async (tripId: string) => {
        const response = await apiClient.post<ApiResponse<{
            checkoutUrl: string;
            sessionId: string;
        }>>(`/tourist/trips/${tripId}/create-checkout-session`);
        return response.data;
    }
};
