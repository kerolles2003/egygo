import { useEffect, useState, useRef, useCallback } from 'react';
import { MessageCircle, Send, Loader2, AlertCircle, X, DollarSign } from 'lucide-react';
import { chatService, type ChatMessage } from '../../api/services/chatService';
import { socketChatService } from '../../services/socketChatService';
import { useAuth } from '../../features/auth/AuthContext';
import { callService } from '../../api/services/callService';
import { tripService } from '../../api/services/tripService';
import type { Trip } from '../../types';

interface TripChatProps {
    trip: Trip;
    isOpen: boolean;
    onClose: () => void;
}

export const TripChat = ({ trip, isOpen, onClose }: TripChatProps) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputMessage, setInputMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [connected, setConnected] = useState(false);
    const [sending, setSending] = useState(false);
    const [showPriceModal, setShowPriceModal] = useState(false);
    const [priceData, setPriceData] = useState({ negotiatedPrice: '', summary: '' });
    const [submitting, setSubmitting] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const hasJoinedRef = useRef(false);
    const messageListenersSetup = useRef(false);

    // Auto-scroll to bottom
    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages, scrollToBottom]);

    // Initialize chat
    useEffect(() => {
        if (!isOpen || !trip?._id) return;

        let mounted = true;
        const token = localStorage.getItem('accessToken');

        if (!token) {
            // Defer state updates to avoid cascading renders
            Promise.resolve().then(() => {
                if (mounted) {
                    setError('Authentication required');
                    setLoading(false);
                }
            });
            return;
        }

        const initChat = async () => {
            try {
                setLoading(true);
                setError(null);

                // Check access
                const accessResult = await chatService.checkAccess(trip._id);
                console.log('[TripChat] Access check result:', accessResult);
                
                if (!accessResult.success || !accessResult.data?.canAccess) {
                    const errorMsg = accessResult.data?.reason || accessResult.message || 'You cannot access this chat';
                    console.log('[TripChat] Access denied:', errorMsg);
                    setError(errorMsg);
                    setLoading(false);
                    return;
                }

                console.log('[TripChat] Access granted, loading history...');

                // Load history
                const historyResult = await chatService.getMessages(trip._id);
                if (mounted && historyResult.success) {
                    setMessages(historyResult.data.messages);
                }

                // Connect to socket
                socketChatService.connect(token);
                
                // Wait for connection to establish (max 3 seconds)
                let attempts = 0;
                while (!socketChatService.isConnected() && attempts < 30) {
                    await new Promise(resolve => setTimeout(resolve, 100));
                    attempts++;
                }
                
                if (!mounted) return;
                
                if (!socketChatService.isConnected()) {
                    setError('Failed to connect to chat server');
                    setLoading(false);
                    return;
                }
                
                setConnected(true);

                // Setup connection status listener
                const checkConnection = setInterval(() => {
                    setConnected(socketChatService.isConnected());
                }, 1000);

                // Join room
                if (!hasJoinedRef.current) {
                    socketChatService.joinChat(
                        trip._id,
                        () => {
                            console.log('[TripChat] Successfully joined chat');
                            hasJoinedRef.current = true;
                            if (mounted) {
                                setConnected(true);
                                setLoading(false);
                            }
                        },
                        (err) => {
                            console.error('[TripChat] Failed to join:', err);
                            if (mounted) {
                                setError(err);
                                setLoading(false);
                            }
                        }
                    );
                }

                // Setup message listeners (only once)
                if (!messageListenersSetup.current) {
                    const handleNewMessage = (msg: ChatMessage) => {
                        console.log('[TripChat] New message received:', msg);
                        if (mounted) {
                            setMessages((prev) => [...prev, msg]);
                        }
                    };

                    const handleChatError = (error: { event: string; error: string }) => {
                        console.error('[TripChat] Chat error:', error);
                        if (mounted) {
                            setError(error.error);
                        }
                    };

                    socketChatService.onNewMessage(handleNewMessage);
                    socketChatService.onChatError(handleChatError);
                    messageListenersSetup.current = true;

                    return () => {
                        socketChatService.offNewMessage(handleNewMessage);
                        socketChatService.offChatError(handleChatError);
                        clearInterval(checkConnection);
                    };
                }

                return () => {
                    clearInterval(checkConnection);
                };
            } catch (err: unknown) {
                console.error('[TripChat] Init error:', err);
                if (mounted) {
                    const errorMessage = err instanceof Error ? err.message : 'Failed to initialize chat';
                    setError(errorMessage);
                    setLoading(false);
                }
            }
        };

        initChat();

        return () => {
            mounted = false;
            if (hasJoinedRef.current) {
                socketChatService.leaveChat(trip._id);
                hasJoinedRef.current = false;
            }
        };
    }, [isOpen, trip._id]);

    // Send message
    const handleSend = useCallback(() => {
        const trimmedMessage = inputMessage.trim();
        if (!trimmedMessage || !connected || sending) return;

        setSending(true);
        socketChatService.sendMessage(
            trip._id,
            trimmedMessage,
            (err) => {
                console.error('[TripChat] Send error:', err);
                setError(err);
                setSending(false);
            }
        );

        // Optimistically clear input
        setInputMessage('');
        setSending(false);
    }, [inputMessage, connected, sending, trip._id]);

    // Submit price proposal
    const handlePriceSubmit = async () => {
        const price = parseFloat(priceData.negotiatedPrice);
        if (!price || price <= 0) {
            alert('Please enter a valid price');
            return;
        }

        setSubmitting(true);
        try {
            // Get the most recent call ID from trip
            let callId = trip.meta?.callId || trip.callSessions?.[trip.callSessions.length - 1]?.callId;
            
            // If no call exists, create one automatically
            if (!callId) {
                console.log('[TripChat] No call found, initiating call for price finalization...');
                const callResponse = await tripService.initiateCall(trip._id);
                callId = callResponse.callId;
                console.log('[TripChat] Call initiated:', callId);
            }

            // End the call with the negotiated price
            await callService.endCall(callId, {
                endReason: 'completed',
                summary: priceData.summary || 'Price negotiated through chat conversation',
                negotiatedPrice: price,
                agreedToTerms: true
            });
            
            setShowPriceModal(false);
            setPriceData({ negotiatedPrice: '', summary: '' });
            alert('Price proposal submitted successfully! Please wait for the guide to confirm.');
            onClose(); // Close chat after successful submission
        } catch (err: unknown) {
            console.error('Failed to submit price:', err);
            const error = err as { response?: { data?: { message?: string } } };
            alert(error?.response?.data?.message || 'Failed to submit price proposal');
        } finally {
            setSubmitting(false);
        }
    };

    // Handle Enter key
    const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }, [handleSend]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-t-2xl">
                    <div className="flex items-center gap-3">
                        <MessageCircle className="w-6 h-6" />
                        <div>
                            <h3 className="font-bold text-lg">Trip Chat</h3>
                            <div className="flex items-center gap-2 text-sm">
                                <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-300' : 'bg-red-300'}`} />
                                <span>{connected ? 'Connected' : 'Disconnected'}</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                    {loading ? (
                        <div className="flex items-center justify-center h-full">
                            <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
                        </div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center">
                                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-2" />
                                <p className="text-red-600 font-medium">{error}</p>
                            </div>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center text-gray-500">
                                <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                <p>No messages yet. Start the conversation!</p>
                            </div>
                        </div>
                    ) : (
                        messages.map((msg) => {
                            const isSent = msg.sender.user === user?._id;
                            return (
                                <div
                                    key={msg._id}
                                    className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                                            isSent
                                                ? 'bg-amber-500 text-white'
                                                : 'bg-white border border-gray-200 text-gray-900'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`text-xs font-medium ${isSent ? 'text-amber-100' : 'text-gray-500'}`}>
                                                {msg.sender.role === 'tourist' ? '👤 Tourist' : '🗺️ Guide'}
                                            </span>
                                            <span className={`text-xs ${isSent ? 'text-amber-100' : 'text-gray-400'}`}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <p className="text-sm break-words whitespace-pre-wrap">{msg.message}</p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-200 bg-white">
                    {error && (
                        <div className="mb-2 p-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                            {error}
                        </div>
                    )}
                    <div className="flex gap-2">
                        <textarea
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder={connected ? "Type a message..." : "Connecting..."}
                            disabled={!connected || loading || sending}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                            rows={2}
                            maxLength={5000}
                        />
                        <button
                            onClick={handleSend}
                            disabled={!connected || !inputMessage.trim() || loading || sending}
                            className="px-6 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {sending ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-gray-500">
                            Press Enter to send, Shift+Enter for new line
                        </p>
                        {user?.role === 'tourist' && trip.status === 'awaiting_call' && (
                            <button
                                onClick={() => setShowPriceModal(true)}
                                className="flex items-center gap-1 px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors"
                            >
                                <DollarSign className="w-4 h-4" />
                                Finalize Price
                            </button>
                        )}
                    </div>
                </div>

                {/* Price Proposal Modal */}
                {showPriceModal && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-4 rounded-2xl">
                        <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xl font-bold text-gray-900">Finalize Trip Price</h3>
                                <button
                                    onClick={() => setShowPriceModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Agreed Price (USD) *
                                    </label>
                                    <input
                                        type="number"
                                        value={priceData.negotiatedPrice}
                                        onChange={(e) => setPriceData({ ...priceData, negotiatedPrice: e.target.value })}
                                        placeholder="Enter final price"
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                                        min="0"
                                        step="0.01"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Summary (Optional)
                                    </label>
                                    <textarea
                                        value={priceData.summary}
                                        onChange={(e) => setPriceData({ ...priceData, summary: e.target.value })}
                                        placeholder="Notes about the agreed price..."
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                                        rows={3}
                                    />
                                </div>
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                                    <p className="text-sm text-amber-800">
                                        <strong>Note:</strong> After submitting, the guide will need to accept this price before you can proceed to payment.
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowPriceModal(false)}
                                        className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handlePriceSubmit}
                                        disabled={submitting || !priceData.negotiatedPrice}
                                        className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {submitting ? 'Submitting...' : 'Submit Price'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
