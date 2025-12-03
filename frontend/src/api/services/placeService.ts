import { apiClient } from '../client';
import type { ApiResponse, PaginatedResponse, Province, Place, Guide } from '../../types';

export const placeService = {
    getAllProvinces: async (params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Province>>('/provinces', { params });
        return response.data;
    },

    searchProvinces: async (query: string) => {
        const response = await apiClient.get<ApiResponse<Province[]>>('/provinces/search', { params: { q: query } });
        return response.data;
    },

    getProvinceBySlug: async (slug: string) => {
        const response = await apiClient.get<ApiResponse<Province>>(`/provinces/${slug}`);
        return response.data;
    },

    getProvinceStats: async (slug: string) => {
        const response = await apiClient.get<ApiResponse<any>>(`/provinces/${slug}/stats`);
        return response.data;
    },

    getPlacesByProvince: async (slug: string, params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Place>>(`/provinces/${slug}/places`, { params });
        return response.data;
    },

    getGuidesByProvince: async (slug: string, params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Guide>>(`/provinces/${slug}/guides`, { params });
        return response.data;
    },

    getAllPlaces: async (params?: any) => {
        const response = await apiClient.get<PaginatedResponse<Place>>('/places', { params });
        return response.data;
    },

    searchPlaces: async (query: string) => {
        const response = await apiClient.get<ApiResponse<Place[]>>('/places/search', { params: { q: query } });
        return response.data;
    },

    getPlacesNear: async (coordinates: [number, number], maxDistance?: number) => {
        const response = await apiClient.get<ApiResponse<Place[]>>('/places/near', {
            params: {
                lat: coordinates[0],
                lng: coordinates[1],
                maxDistance
            }
        });
        return response.data;
    },

    getPlaceById: async (id: string) => {
        const response = await apiClient.get<ApiResponse<Place>>(`/places/${id}`);
        return response.data;
    },
};
