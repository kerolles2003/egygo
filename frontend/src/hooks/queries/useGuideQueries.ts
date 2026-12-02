import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { guideService } from '../../api/services/guideService';
import { tripService } from '../../api/services/tripService';

export const useGuideProfile = () => {
    return useQuery({
        queryKey: ['guide', 'profile'],
        queryFn: guideService.getProfile,
    });
};

export const useUpdateGuideProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: guideService.updateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['guide', 'profile'] });
        },
    });
};

export const useGuideDocuments = () => {
    return useQuery({
        queryKey: ['guide', 'documents'],
        queryFn: guideService.getDocuments,
    });
};

export const useUploadDocument = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: guideService.uploadDocument,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['guide', 'documents'] });
        },
    });
};

export const useGuideTrips = (params?: any, options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ['guide', 'trips', params],
        queryFn: () => tripService.getGuideTrips(params),
        enabled: options?.enabled ?? true,
    });
};

export const useGuideTrip = (id: string, options?: { enabled?: boolean }) => {
    return useQuery({
        queryKey: ['guide', 'trips', id],
        queryFn: () => tripService.getGuideTripById(id),
        enabled: !!id && (options?.enabled ?? true),
    });
};

export const useAcceptTrip = () => {
    // Socket handles real-time status updates - no need to invalidate
    return useMutation({
        mutationFn: tripService.acceptTrip,
    });
};

export const useRejectTrip = () => {
    // Socket handles real-time status updates - no need to invalidate
    return useMutation({
        mutationFn: ({ id, reason }: { id: string; reason: string }) =>
            tripService.rejectTrip(id, reason),
    });
};

export const useCompleteTrip = () => {
    // Socket handles real-time status updates - no need to invalidate
    return useMutation({
        mutationFn: guideService.completeTrip,
    });
};

export const usePublicGuide = (id: string) => {
    return useQuery({
        queryKey: ['guides', 'public', id],
        queryFn: () => guideService.getPublicGuide(id),
        enabled: !!id,
    });
};

export const useCreateOrUpdateProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: guideService.createOrUpdateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['guide', 'profile'] });
            queryClient.invalidateQueries({ queryKey: ['guides', 'me'] });
        },
    });
};

export const useOwnProfile = () => {
    return useQuery({
        queryKey: ['guides', 'me'],
        queryFn: guideService.getOwnProfile,
    });
};

export const useUploadGuideDocumentById = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, formData }: { id: string; formData: FormData }) => guideService.uploadGuideDocumentById(id, formData),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['guides', 'public', id] });
        },
    });
};

export const useIncomingCalls = (enabled: boolean = true) => {
    return useQuery({
        queryKey: ['guide', 'calls', 'incoming'],
        queryFn: guideService.getIncomingCalls,
        refetchInterval: 5001, // Poll every 5 seconds
        enabled,
    });
};

export const useGuideJoinCall = () => {
    return useMutation({
        mutationFn: guideService.joinCall,
    });
};

export const useCancelTrip = () => {
    // Socket handles real-time status updates - no need to invalidate
    return useMutation({
        mutationFn: guideService.cancelTrip,
    });
};

export const useProposeChange = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => 
            guideService.proposeChange(id, data),
        onSuccess: (_, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips'] });
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips', id] });
        },
    });
};
