import { useMutation, useQuery } from '@tanstack/react-query';
import { authService } from '../../api/services/authService';

export const useRegister = () => {
    return useMutation({
        mutationFn: authService.register,
    });
};

export const useLogin = () => {
    return useMutation({
        mutationFn: authService.login,
    });
};

export const useVerifyOTP = () => {
    return useMutation({
        mutationFn: authService.verifyOTP,
    });
};

export const useResendOTP = () => {
    return useMutation({
        mutationFn: authService.resendOTP,
    });
};

export const useLogout = () => {
    return useMutation({
        mutationFn: authService.logout,
    });
};

export const useChangePassword = () => {
    return useMutation({
        mutationFn: authService.changePassword,
    });
};

export const useMe = () => {
    return useQuery({
        queryKey: ['me'],
        queryFn: authService.getMe,
        retry: false,
    });
};
