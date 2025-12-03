import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import AgoraRTC from 'agora-rtc-sdk-ng';
import type { IAgoraRTCClient, ICameraVideoTrack, IMicrophoneAudioTrack } from 'agora-rtc-sdk-ng';
import { callService } from '../api/services/callService';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';

export const CallPage = () => {
    const { callId } = useParams<{ callId: string }>();
    const [searchParams] = useSearchParams();
    const tripId = searchParams.get('tripId');
    const navigate = useNavigate();

    const [joined, setJoined] = useState(false);
    const [localVideoTrack, setLocalVideoTrack] = useState<ICameraVideoTrack | null>(null);
    const [localAudioTrack, setLocalAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);
    const [remoteUsers, setRemoteUsers] = useState<any[]>([]);

    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(true);

    const client = useRef<IAgoraRTCClient | null>(null);

    useEffect(() => {
        if (!callId) return;

        let mounted = true;

        const initCall = async () => {
            try {
                // 1. Get Token and Join Details
                const joinData = await callService.joinCall(callId);
                // joinData should match JoinCallResponse: { appId, channelName, uid, token, role, ... }
                // Note: callService.joinCall returns ApiResponse<any>, so we access data.
                const { appId, channelName, uid, token } = (joinData as any).data || joinData;

                if (!appId || !token) {
                    console.error("Missing Agora credentials", joinData);
                    alert("Failed to join call: Missing credentials");
                    return;
                }

                if (!mounted) return;

                // 2. Create Client
                client.current = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

                // 3. Setup Event Listeners
                client.current.on('user-published', async (user, mediaType) => {
                    await client.current?.subscribe(user, mediaType);
                    if (mediaType === 'video') {
                        setRemoteUsers(prev => {
                            // Avoid duplicates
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
                } else {
                    audioTrack.close();
                    videoTrack.close();
                    return;
                }

                await client.current.publish([audioTrack, videoTrack]);

            } catch (error) {
                console.error("Error joining call:", error);
                alert("Error joining call. Please try again.");
                if (mounted) navigate(tripId ? `/trips/${tripId}` : '/trips');
            }
        };

        initCall();

        return () => {
            mounted = false;
            // Cleanup
            localAudioTrack?.close();
            localVideoTrack?.close();
            client.current?.leave();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [callId]);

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

    const handleEndCall = async () => {
        if (confirm("End the call?")) {
            try {
                // Clean up local tracks before leaving
                localAudioTrack?.close();
                localVideoTrack?.close();
                await client.current?.leave();

                await callService.endCall(callId!, { endReason: 'completed' });
            } catch (e) {
                console.error("Error ending call backend", e);
            }
            navigate(tripId ? `/trips/${tripId}` : '/trips');
        }
    };

    return (
        <div className="h-screen bg-gray-900 flex flex-col">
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
                <button onClick={handleEndCall} className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors">
                    <PhoneOff />
                </button>
                <button onClick={toggleCamera} className={`p-4 rounded-full ${cameraOn ? 'bg-gray-600 hover:bg-gray-500' : 'bg-red-600 hover:bg-red-700'} text-white transition-colors`}>
                    {cameraOn ? <Video /> : <VideoOff />}
                </button>
            </div>
        </div>
    );
};
