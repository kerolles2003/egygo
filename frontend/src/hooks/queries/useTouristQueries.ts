import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { touristService } from '../../api/services/touristService';
import { callService } from '../../api/services/callService';

export const useTouristProfile = () => {
    return useQuery({
        queryKey: ['tourist', 'profile'],
        queryFn: touristService.getProfile,
    });
};

export const useUpdateTouristProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: touristService.updateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tourist', 'profile'] });
        },
    });
};

export const useTouristAttractions = (params?: any) => {
    return useQuery({
        queryKey: ['tourist', 'attractions', params],
        queryFn: () => touristService.getAttractions(params),
    });
};

export const useTouristGuides = (params?: any) => {
    return useQuery({
        queryKey: ['tourist', 'guides', params],
        queryFn: () => touristService.getGuides(params),
    });
};

export const useCreateTrip = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: touristService.createTrip,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tourist', 'trips'] });
        },
    });
};

export const useTouristTrips = () => {
    return useQuery({
        queryKey: ['tourist', 'trips'],
        queryFn: touristService.getTrips,
    });
};

export const useTouristTrip = (id: string) => {
    return useQuery({
        queryKey: ['tourist', 'trips', id],
        queryFn: () => touristService.getTrip(id),
        enabled: !!id,
    });
};

export const useTripGuides = (tripId: string, params?: any) => {
    return useQuery({
        queryKey: ['tourist', 'trips', tripId, 'guides', params],
        queryFn: () => touristService.getTripGuides(tripId, params),
        enabled: !!tripId,
    });
};

export const useSelectGuide = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ tripId, guideId }: { tripId: string; guideId: string }) =>
            touristService.selectGuide(tripId, guideId),
        onSuccess: (_, { tripId }) => {
            queryClient.invalidateQueries({ queryKey: ['tourist', 'trips', tripId] });
        },
    });
};

export const useCancelTrip = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: touristService.cancelTrip,
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['tourist', 'trips'] });
            queryClient.invalidateQueries({ queryKey: ['tourist', 'trips', id] });
        },
    });
};

export const useReviewTrip = () => {
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: { rating: number; comment: string } }) =>
            touristService.reviewTrip(id, data),
    });
};

export const useConvertCallToTrip = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ callId, data }: { callId: string; data: any }) => touristService.convertCallToTrip(callId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tourist', 'trips'] });
        },
    });
};

export const useInitiateCall = () => {
    return useMutation({
        mutationFn: (tripId: string) => callService.initiateCall(tripId),
    });
};
