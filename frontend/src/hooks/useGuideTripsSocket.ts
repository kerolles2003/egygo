import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io, Socket } from 'socket.io-client';

interface TripStatusUpdate {
    tripId: string;
    status: string;
    timestamp: string;
    paymentStatus?: string;
    confirmedAt?: string;
    cancelledAt?: string;
    cancelledBy?: string;
}

interface UseGuideTripsSocketOptions {
    token: string | null;
    enabled?: boolean;
    onUpdate?: (data: TripStatusUpdate) => void;
}

/**
 * Custom hook for real-time guide trip list updates via Socket.io
 * 
 * This hook allows guides to receive real-time updates about ALL their trips.
 * It listens for trip_status_updated events and automatically refreshes the trip list.
 * 
 * Features:
 * - Automatic connection/disconnection based on enabled flag
 * - Listens to all trip status updates
 * - Automatically invalidates and refetches guide trips query
 * - Cleanup on unmount
 * - Optional - gracefully degrades if socket fails
 */
export const useGuideTripsSocket = ({ 
    token, 
    enabled = true,
    onUpdate
}: UseGuideTripsSocketOptions) => {
    const socketRef = useRef<Socket | null>(null);
    const queryClient = useQueryClient();
    const [isConnected, setIsConnected] = useState(false);

    // Main effect: connect, setup listeners, and cleanup
    useEffect(() => {
        if (!enabled || !token) {
            return;
        }

        // Prevent double connection
        if (socketRef.current?.connected) {
            return;
        }

        const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';
        
        try {
            // Create socket connection
            const socket = io(API_URL, {
                auth: { token },
                transports: ['websocket', 'polling'],
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionAttempts: 5,
            });

            socketRef.current = socket;

            // Connection event handlers
            socket.on('connect', () => {
                console.log('[GuideTripsSocket] Connected to server');
                setIsConnected(true);
            });

            socket.on('disconnect', (reason) => {
                console.log('[GuideTripsSocket] Disconnected:', reason);
                setIsConnected(false);
            });

            socket.on('connect_error', (error) => {
                console.error('[GuideTripsSocket] Connection error:', error.message);
                setIsConnected(false);
            });

            // Trip status update handler
            const handleStatusUpdate = (data: TripStatusUpdate) => {
                try {
                    console.log('[GuideTripsSocket] Received status update:', data);
                    
                    // Call optional callback
                    if (onUpdate) {
                        onUpdate(data);
                    }

                    // Invalidate guide trips query to trigger refetch
                    queryClient.invalidateQueries({ queryKey: ['guide', 'trips'] });
                    
                    // Also invalidate specific trip if it's in the cache
                    queryClient.invalidateQueries({ queryKey: ['guide', 'trips', data.tripId] });
                    
                    console.log('[GuideTripsSocket] Trip list query invalidated for refresh');
                } catch (error) {
                    console.error('[GuideTripsSocket] Error handling status update:', error);
                }
            };

            socket.on('trip_status_updated', handleStatusUpdate);

            // Cleanup function
            return () => {
                console.log('[GuideTripsSocket] Cleaning up socket connection');
                socket.off('connect');
                socket.off('disconnect');
                socket.off('connect_error');
                socket.off('trip_status_updated', handleStatusUpdate);
                socket.disconnect();
                socketRef.current = null;
                setIsConnected(false);
            };
        } catch (error) {
            console.error('[GuideTripsSocket] Failed to initialize:', error);
            // State will remain false (default), no need to set it here
        }
    }, [enabled, token, onUpdate, queryClient]);

    // Return connection status for UI feedback
    return {
        isConnected,
    };
};
