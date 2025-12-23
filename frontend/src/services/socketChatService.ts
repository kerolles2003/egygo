import { io, Socket } from 'socket.io-client';
import type { ChatMessage } from '../api/services/chatService';

export interface JoinedChatData {
    tripId: string;
    roomName: string;
    message: string;
}

export interface SocketChatService {
    connect: (token: string) => Socket;
    disconnect: () => void;
    joinChat: (tripId: string, onSuccess?: (data: JoinedChatData) => void, onError?: (error: string) => void) => void;
    leaveChat: (tripId: string) => void;
    sendMessage: (tripId: string, message: string, onError?: (error: string) => void) => void;
    onNewMessage: (callback: (message: ChatMessage) => void) => void;
    offNewMessage: (callback: (message: ChatMessage) => void) => void;
    onChatError: (callback: (error: { event: string; error: string }) => void) => void;
    offChatError: (callback: (error: { event: string; error: string }) => void) => void;
    isConnected: () => boolean;
}

class SocketChatServiceImpl implements SocketChatService {
    private socket: Socket | null = null;
    private connected = false;

    connect(token: string): Socket {
        if (this.socket?.connected) {
            return this.socket;
        }

        const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001';
        
        this.socket = io(API_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        this.setupListeners();
        return this.socket;
    }

    private setupListeners() {
        if (!this.socket) return;

        this.socket.on('connect', () => {
            console.log('[Chat] Connected to server');
            this.connected = true;
        });

        this.socket.on('disconnect', (reason) => {
            console.log('[Chat] Disconnected:', reason);
            this.connected = false;
        });

        this.socket.on('connect_error', (error) => {
            console.error('[Chat] Connection error:', error.message);
            this.connected = false;
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
            this.connected = false;
        }
    }

    joinChat(tripId: string, onSuccess?: (data: JoinedChatData) => void, onError?: (error: string) => void) {
        if (!this.socket?.connected) {
            onError?.('Not connected to chat server');
            return;
        }

        this.socket.emit('join_trip_chat', { tripId });

        // Listen for success
        const handleJoined = (data: JoinedChatData) => {
            console.log('[Chat] Joined chat:', data);
            onSuccess?.(data);
            this.socket?.off('joined_chat', handleJoined);
        };

        // Listen for error
        const handleError = (error: { event: string; error: string }) => {
            if (error.event === 'join_trip_chat') {
                console.error('[Chat] Join error:', error);
                onError?.(error.error);
                this.socket?.off('chat_error', handleError);
            }
        };

        this.socket.once('joined_chat', handleJoined);
        this.socket.once('chat_error', handleError);
    }

    leaveChat(tripId: string) {
        if (!this.socket?.connected) return;
        this.socket.emit('leave_trip_chat', { tripId });
    }

    sendMessage(tripId: string, message: string, onError?: (error: string) => void) {
        if (!this.socket?.connected) {
            onError?.('Not connected to chat server');
            return;
        }

        if (!message?.trim()) {
            onError?.('Message cannot be empty');
            return;
        }

        this.socket.emit('send_message', { tripId, message });

        // Listen for errors on this specific send
        const handleError = (error: { event: string; error: string }) => {
            if (error.event === 'send_message') {
                console.error('[Chat] Send error:', error);
                onError?.(error.error);
                this.socket?.off('chat_error', handleError);
            }
        };

        this.socket.once('chat_error', handleError);
    }

    onNewMessage(callback: (message: ChatMessage) => void) {
        if (!this.socket) return;
        this.socket.on('new_message', callback);
    }

    offNewMessage(callback: (message: ChatMessage) => void) {
        if (!this.socket) return;
        this.socket.off('new_message', callback);
    }

    onChatError(callback: (error: { event: string; error: string }) => void) {
        if (!this.socket) return;
        this.socket.on('chat_error', callback);
    }

    offChatError(callback: (error: { event: string; error: string }) => void) {
        if (!this.socket) return;
        this.socket.off('chat_error', callback);
    }

    isConnected(): boolean {
        return this.connected && !!this.socket?.connected;
    }
}

export const socketChatService = new SocketChatServiceImpl();
