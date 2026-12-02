import { useMutation, useQuery } from '@tanstack/react-query';
import { callService } from '../../api/services/callService';
import { tripService } from '../../api/services/tripService';

export const useInitiateCall = () => {
    return useMutation({
        mutationFn: (tripId: string) => tripService.initiateCall(tripId),
    });
};

export const useCallToken = (callId: string) => {
    return useQuery({
        queryKey: ['calls', callId, 'token'],
        queryFn: () => callService.getCallToken(callId),
        enabled: !!callId,
    });
};

export const useEndCall = () => {
    return useMutation({
        mutationFn: ({ callId, data }: { callId: string; data?: any }) => callService.endCall(callId, data),
    });
};

export const useActiveCalls = () => {
    return useQuery({
        queryKey: ['calls', 'active'],
        queryFn: callService.getActiveCalls,
    });
};
