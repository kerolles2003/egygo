import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { guideService } from '../../api/services/guideService';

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

export const useGuideTrips = () => {
    return useQuery({
        queryKey: ['guide', 'trips'],
        queryFn: guideService.getTrips,
    });
};

export const useGuideTrip = (id: string) => {
    return useQuery({
        queryKey: ['guide', 'trips', id],
        queryFn: () => guideService.getTrip(id),
        enabled: !!id,
    });
};

export const useAcceptTrip = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: guideService.acceptTrip,
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips'] });
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips', id] });
        },
    });
};

export const useRejectTrip = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: guideService.rejectTrip,
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips'] });
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips', id] });
        },
    });
};

export const useCompleteTrip = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: guideService.completeTrip,
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips'] });
            queryClient.invalidateQueries({ queryKey: ['guide', 'trips', id] });
        },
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
