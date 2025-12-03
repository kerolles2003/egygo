import { useQuery, useMutation } from '@tanstack/react-query';
import { attractionService } from '../../api/services/attractionService';

export const useAttractions = (params?: any) => {
    return useQuery({
        queryKey: ['attractions', params],
        queryFn: () => attractionService.getAllAttractions(params),
    });
};

export const useAttraction = (id: string) => {
    return useQuery({
        queryKey: ['attractions', id],
        queryFn: () => attractionService.getAttractionById(id),
        enabled: !!id,
    });
};

export const useBookFromPlanner = () => {
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => attractionService.bookFromPlanner(id, data),
    });
};
