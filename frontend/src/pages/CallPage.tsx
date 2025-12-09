import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import AgoraRTC from 'agora-rtc-sdk-ng';
import type { IAgoraRTCClient, ICameraVideoTrack, IMicrophoneAudioTrack } from 'agora-rtc-sdk-ng';
import { callService } from '../api/services/callService';
import { tripService } from '../api/services/tripService';
import { Mic, MicOff, Video, VideoOff, PhoneOff, X } from 'lucide-react';

export const CallPage = () => {
    const { callId: paramCallId, tripId: paramTripId } = useParams<{ callId?: string; tripId?: string }>();
    const navigate = useNavigate();
    const location = useLocation();

    // State for call logic
    const [activeCallId, setActiveCallId] = useState<string | null>(paramCallId || null);
    const [joined, setJoined] = useState(false);
    const [localVideoTrack, setLocalVideoTrack] = useState<ICameraVideoTrack | null>(null);
    const [localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);
    const [remoteUsers, setRemoteUsers] = useState<any[]>([]);
    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(true);
    const [isInitiating, setIsInitiating] = useState(false);

    // State for End Call Modal
    const [showEndModal, setShowEndModal] = useState(false);
    const [summary, setSummary] = useState('');
    const [negotiatedPrice, setNegotiatedPrice] = useState('');
    const [isEnding, setIsEnding] = useState(false);

    const client = useRef<IAgoraRTCClient | null>(null);

    // Effect to initiate call if tripId is provided but no callId
    useEffect(() => {
        const initiateCall = async () => {
            if (paramTripId && !activeCallId && !isInitiating) {
                setIsInitiating(true);
                try {
                    const response = await tripService.initiateCall(paramTripId);
                    setActiveCallId(response.callId);
                    // Update URL without reloading
                    window.history.replaceState(null, '', `/calls/${response.callId}?tripId=${paramTripId}`);
                } catch (error) {
                    console.error("Failed to initiate call:", error);
                    alert("Failed to initiate call. Please try again.");
                    navigate(`/trips/${paramTripId}`);
                } finally {
                    setIsInitiating(false);
                }
            }
        };

        initiateCall();
    }, [paramTripId, activeCallId, navigate, isInitiating]);

    // Effect to join call once we have a callId
    useEffect(() => {
        if (!activeCallId) return;

        let mounted = true;

        const joinCall = async () => {
            try {
                // 1. Get Token and Join Details
                const joinData = await callService.joinCall(activeCallId);
                const { appId, channelName, uid, token } = (joinData as any).data || joinData;

                if (!appId || !token) {
                    throw new Error("Missing Agora credentials");
                }

                if (!mounted) return;

                // Disable log upload to prevent ad-blocker errors
                AgoraRTC.disableLogUpload();

                // 2. Create Client
                client.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

                // 3. Setup Event Listeners
                client.current.on('user-published', async (user, mediaType) => {
                    await client.current?.subscribe(user, mediaType);
                    if (mediaType === 'video') {
                        setRemoteUsers(prev => {
                            if (prev.find(u => u.uid === user.uid)) return prev;
                            return [...prev, user];
                        });
                    }
                    if (mediaType === 'audio') {
                        user.audioTrack?.play();
                    }
                });

                client.current.on('user-unpublished', (user, mediaType) => {
                    if (mediaType === 'video') {
                        setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
                    }
                });

                client.current.on('user-left', (user) => {
                    setRemoteUsers(prev => prev.filter(u => u.uid !== user.uid));
                });

                // 4. Join Channel
                await client.current.join(appId, channelName, token, uid);
                if (mounted) setJoined(true);

                // 5. Create and Publish Local Tracks
                const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();

                if (mounted) {
                    setLocalAudioTrack(audioTrack);
                    setLocalVideoTrack(videoTrack);
                    await client.current.publish([audioTrack, videoTrack]);
                } else {
                    audioTrack.close();
                    videoTrack.close();
                }

            } catch (error) {
                console.error("Error joining call:", error);
                alert("Error joining call. Please try again.");
                // Try to go back to trip details if possible
                const tripId = paramTripId || new URLSearchParams(location.search).get('tripId');
                if (tripId) navigate(`/trips/${tripId}`);
                else navigate('/trips');
            }
        };

        joinCall();

        return () => {
            mounted = false;
            localAudioTrack?.close();
            localVideoTrack?.close();
            client.current?.leave();
        };
    }, [activeCallId, paramTripId, navigate, location.search]);

    // Track playing effects
    useEffect(() => {
        if (localVideoTrack && joined) {
            localVideoTrack.play('local-player');
        }
    }, [localVideoTrack, joined]);

    useEffect(() => {
        remoteUsers.forEach(user => {
            const containerId = `remote-player-${user.uid}`;
            const container = document.getElementById(containerId);
            if (container && user.videoTrack) {
                user.videoTrack.play(container);
            }
        });
    }, [remoteUsers]);

    const toggleMic = async () => {
        if (localAudioTrack) {
            await localAudioTrack.setEnabled(!micOn);
            setMicOn(!micOn);
        }
    };

    const toggleCamera = async () => {
        if (localVideoTrack) {
            await localVideoTrack.setEnabled(!cameraOn);
            setCameraOn(!cameraOn);
        }
    };

    const handleHangUpClick = () => {
        setShowEndModal(true);
    };

    const submitEndCall = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeCallId) return;

        setIsEnding(true);
        try {
            // Clean up local tracks
            localAudioTrack?.close();
            localVideoTrack?.close();
            await client.current?.leave();

            await callService.endCall(activeCallId, {
                endReason: 'completed',
                summary,
                negotiatedPrice: negotiatedPrice ? Number(negotiatedPrice) : undefined
            });

            // Navigate back to trip details
            const tripId = paramTripId || new URLSearchParams(location.search).get('tripId');
            if (tripId) navigate(`/trips/${tripId}`);
            else navigate('/trips');

        } catch (error) {
            console.error("Error ending call:", error);
            alert("Failed to submit call details. Please try again.");
            setIsEnding(false);
        }
    };

    if (isInitiating) {
        return (
            <div className="h-screen bg-gray-900 flex items-center justify-center text-white">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4"></div>
                    <p>Initiating secure call...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-gray-900 flex flex-col relative">
            <div className="flex-1 relative">
                {/* Remote Videos Grid */}
                <div className="absolute inset-0 flex flex-wrap items-center justify-center p-4 gap-4">
                    {remoteUsers.length === 0 && (
                        <div className="text-white text-xl">Waiting for others to join...</div>
                    )}
                    {remoteUsers.map(user => (
                        <div key={user.uid} id={`remote-player-${user.uid}`} className="w-full max-w-2xl aspect-video bg-black rounded-lg overflow-hidden relative border border-gray-700">
                            <span className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-sm z-10">User {user.uid}</span>
                        </div>
                    ))}
                </div>

                {/* Local Video (PiP) */}
                <div className="absolute bottom-24 right-4 w-48 aspect-video bg-black rounded-lg overflow-hidden border-2 border-gray-700 shadow-lg z-20">
                    <div id="local-player" className="w-full h-full"></div>
                    <span className="absolute bottom-2 left-2 text-white text-xs bg-black/50 px-1 rounded z-10">You</span>
                </div>
            </div>

            {/* Controls */}
            <div className="h-20 bg-gray-800 flex items-center justify-center space-x-6 z-30">
                <button onClick={toggleMic} className={`p-4 rounded-full ${micOn ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-700'} text-white transition-colors`}>
                    {micOn ? <Mic /> : <MicOff />}
                </button>
                <button onClick={handleHangUpClick} className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors">
                    <PhoneOff />
                </button>
                <button onClick={toggleCamera} className={`p-4 rounded-full ${cameraOn ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-700'} text-white transition-colors`}>
                    {cameraOn ? <Video /> : <VideoOff />}
                </button>
            </div>

            {/* End Call Modal */}
            {showEndModal && (
                <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900">End Call & Summary</h2>
                            <button onClick={() => setShowEndModal(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={submitEndCall} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Call Summary</label>
                                <textarea
                                    value={summary}
                                    onChange={(e) => setSummary(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500"
                                    rows={3}
                                    placeholder="What did you discuss?"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Agreed Price (EGP)</label>
                                <input
                                    type="number"
                                    value={negotiatedPrice}
                                    onChange={(e) => setNegotiatedPrice(e.target.value)}
                                    className="w-full rounded-lg border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500"
                                    placeholder="e.g. 500"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">Enter the final price agreed upon during the call.</p>
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={isEnding}
                                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors disabled:opacity-70"
                                >
                                    {isEnding ? 'Ending Call...' : 'Confirm & End Call'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};
