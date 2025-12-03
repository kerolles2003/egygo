import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../api/services/adminService';

export const usePendingGuides = (params?: any) => {
    return useQuery({
        queryKey: ['admin', 'guides', 'pending', params],
        queryFn: () => adminService.getPendingGuides(params),
    });
};

export const useAdminGuideDetails = (id: string) => {
    return useQuery({
        queryKey: ['admin', 'guides', id],
        queryFn: () => adminService.getGuideDetails(id),
        enabled: !!id,
    });
};

export const useVerifyGuideDocument = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ guideId, data }: { guideId: string; data: any }) =>
            adminService.verifyGuideDocument(guideId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'guides'] });
        },
    });
};

export const useCreateAttraction = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: adminService.createAttraction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attractions'] });
        },
    });
};

export const useUpdateAttraction = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => adminService.updateAttraction(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attractions'] });
        },
    });
};

export const useDeleteAttraction = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: adminService.deleteAttraction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attractions'] });
        },
    });
};

export const useAdminGuideDocuments = (id: string) => {
    return useQuery({
        queryKey: ['admin', 'guides', id, 'documents'],
        queryFn: () => adminService.getGuideDocuments(id),
        enabled: !!id,
    });
};
