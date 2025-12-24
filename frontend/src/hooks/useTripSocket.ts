import { useEffect, useRef, useCallback } from 'react';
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

interface UseTripSocketOptions {
    tripId: string;
    token: string | null;
    enabled?: boolean;
    onStatusUpdate?: (data: TripStatusUpdate) => void;
}

/**
 * Custom hook for real-time trip status updates via Socket.io
 * 
 * Features:
 * - Automatic connection/disconnection based on enabled flag
 * - Room management (join/leave)
 * - Status update listener with tripId validation
 * - Cleanup on unmount
 * - Optional - gracefully degrades if socket fails
 */
export const useTripSocket = ({ 
    tripId, 
    token, 
    enabled = true,
    onStatusUpdate 
}: UseTripSocketOptions) => {
    const socketRef = useRef<Socket | null>(null);
    const isInitialized = useRef(false);

    // Connect to socket server
    const connect = useCallback(() => {
        if (!token || !enabled || socketRef.current?.connected) {
            return;
        }

        const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';
        
        try {
            socketRef.current = io(API_URL, {
                auth: { token },
                transports: ['websocket', 'polling'],
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionAttempts: 5,
            });

            socketRef.current.on('connect', () => {
                console.log('[TripSocket] Connected to server');
            });

            socketRef.current.on('disconnect', (reason) => {
                console.log('[TripSocket] Disconnected:', reason);
            });

            socketRef.current.on('connect_error', (error) => {
                console.error('[TripSocket] Connection error:', error.message);
                // Don't throw - socket is optional
            });

            isInitialized.current = true;
        } catch (error) {
            console.error('[TripSocket] Failed to initialize:', error);
            // Don't throw - socket is optional
        }
    }, [token, enabled]);

    // Join trip room
    const joinRoom = useCallback(() => {
        if (!socketRef.current?.connected || !tripId) {
            return;
        }

        try {
            socketRef.current.emit('join_trip_room', { tripId });
            console.log('[TripSocket] Joining room for trip:', tripId);

            // Listen for confirmation
            socketRef.current.once('trip_room_joined', (data) => {
                console.log('[TripSocket] Room joined:', data);
            });
        } catch (error) {
            console.error('[TripSocket] Failed to join room:', error);
            // Don't throw - socket is optional
        }
    }, [tripId]);

    // Leave trip room
    const leaveRoom = useCallback(() => {
        if (!socketRef.current?.connected || !tripId) {
            return;
        }

        try {
            socketRef.current.emit('leave_trip_room', { tripId });
            console.log('[TripSocket] Leaving room for trip:', tripId);
        } catch (error) {
            console.error('[TripSocket] Failed to leave room:', error);
            // Don't throw - socket is optional
        }
    }, [tripId]);

    // Setup status update listener
    useEffect(() => {
        if (!socketRef.current || !onStatusUpdate || !tripId) {
            return;
        }

        const handleStatusUpdate = (data: TripStatusUpdate) => {
            try {
                console.log('[TripSocket] Received status update:', data);
                
                // Validate tripId matches current trip
                if (data.tripId !== tripId) {
                    console.warn('[TripSocket] Ignoring update for different trip:', data.tripId);
                    return;
                }

                onStatusUpdate(data);
            } catch (error) {
                console.error('[TripSocket] Error handling status update:', error);
                // Don't throw - just log
            }
        };

        socketRef.current.on('trip_status_updated', handleStatusUpdate);

        return () => {
            socketRef.current?.off('trip_status_updated', handleStatusUpdate);
        };
    }, [tripId, onStatusUpdate]);

    // Main effect: connect, join room, cleanup
    useEffect(() => {
        if (!enabled || !tripId || !token) {
            return;
        }

        // Connect if not already connected
        connect();

        // Wait for connection then join room
        const socket = socketRef.current;
        if (socket) {
            if (socket.connected) {
                joinRoom();
            } else {
                socket.once('connect', joinRoom);
            }
        }

        // Cleanup on unmount or when dependencies change
        return () => {
            leaveRoom();
            
            if (socketRef.current) {
                socketRef.current.off('connect', joinRoom);
                socketRef.current.disconnect();
                socketRef.current = null;
                isInitialized.current = false;
            }
        };
    }, [enabled, tripId, token, connect, joinRoom, leaveRoom]);

    // Return nothing - this hook only manages side effects
    // Status updates are handled via the onStatusUpdate callback
};
