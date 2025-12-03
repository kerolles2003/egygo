import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import { placeService } from '../../api/services/placeService';

export const useProvinces = (params?: any, options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) => {
    return useQuery({
        queryKey: ['provinces', params],
        queryFn: () => placeService.getAllProvinces(params),
        ...options,
    });
};

export const useProvinceSearch = (query: string, options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) => {
    return useQuery({
        queryKey: ['provinces', 'search', query],
        queryFn: () => placeService.searchProvinces(query),
        enabled: !!query,
        ...options,
    });
};

export const useProvince = (slug: string) => {
    return useQuery({
        queryKey: ['provinces', slug],
        queryFn: () => placeService.getProvinceBySlug(slug),
        enabled: !!slug,
    });
};

export const useProvinceStats = (slug: string) => {
    return useQuery({
        queryKey: ['provinces', slug, 'stats'],
        queryFn: () => placeService.getProvinceStats(slug),
        enabled: !!slug,
    });
};

export const useProvincePlaces = (slug: string, params?: any) => {
    return useQuery({
        queryKey: ['provinces', slug, 'places', params],
        queryFn: () => placeService.getPlacesByProvince(slug, params),
        enabled: !!slug,
    });
};

export const useProvinceGuides = (slug: string, params?: any) => {
    return useQuery({
        queryKey: ['provinces', slug, 'guides', params],
        queryFn: () => placeService.getGuidesByProvince(slug, params),
        enabled: !!slug,
    });
};

export const usePlaces = (params?: any, options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) => {
    return useQuery({
        queryKey: ['places', params],
        queryFn: () => placeService.getAllPlaces(params),
        ...options,
    });
};

export const usePlaceSearch = (params: { q: string }, options?: Omit<UseQueryOptions<any>, 'queryKey' | 'queryFn'>) => {
    return useQuery({
        queryKey: ['places', 'search', params.q],
        queryFn: () => placeService.searchPlaces(params.q),
        enabled: !!params.q,
        ...options,
    });
};

export const usePlacesNear = (coordinates: [number, number], maxDistance?: number) => {
    return useQuery({
        queryKey: ['places', 'near', coordinates, maxDistance],
        queryFn: () => placeService.getPlacesNear(coordinates, maxDistance),
        enabled: !!coordinates && coordinates.length === 2,
    });
};

export const usePlace = (id: string) => {
    return useQuery({
        queryKey: ['places', id],
        queryFn: () => placeService.getPlaceById(id),
        enabled: !!id,
    });
};
