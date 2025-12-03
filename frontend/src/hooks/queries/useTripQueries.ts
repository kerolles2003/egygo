import { useMutation, useQuery } from '@tanstack/react-query';
import { tripService } from '../../api/services/tripService';

export const useEstimateTrip = () => {
    return useMutation({
        mutationFn: tripService.estimateTrip,
    });
};

export const useAllTrips = (params?: any) => {
    return useQuery({
        queryKey: ['trips', params],
        queryFn: () => tripService.getAllTrips(params),
    });
};

export const useTripDetails = (id: string) => {
    return useQuery({
        queryKey: ['trips', id],
        queryFn: () => tripService.getTripById(id),
        enabled: !!id,
    });
};
