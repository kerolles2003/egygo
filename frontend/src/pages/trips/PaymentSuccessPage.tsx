import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { tripService } from '../../api/services/tripService';

export const PaymentSuccessPage = () => {
    const { tripId } = useParams<{ tripId: string }>();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [countdown, setCountdown] = useState(10);
    const [isVerifying, setIsVerifying] = useState(true);
    const [verificationStatus, setVerificationStatus] = useState<'checking' | 'confirmed' | 'pending'>('checking');
    
    const sessionId = searchParams.get('session_id');

    useEffect(() => {
        let pollCount = 0;
        const maxPolls = 15; // Poll for up to 15 seconds
        
        // Poll trip status to wait for webhook processing
        const pollTripStatus = async () => {
            try {
                const response = await tripService.getTripById(tripId!);
                
                if (response.success && response.data) {
                    const trip = response.data;
                    
                    // Check if payment has been confirmed
                    if (trip.status === 'confirmed' && trip.paymentStatus === 'paid') {
                        setVerificationStatus('confirmed');
                        setIsVerifying(false);
                        return true; // Stop polling
                    }
                }
                
                pollCount++;
                if (pollCount >= maxPolls) {
                    // Max polls reached, still show success but note it's pending
                    setVerificationStatus('pending');
                    setIsVerifying(false);
                    return true; // Stop polling
                }
                
                return false; // Continue polling
            } catch (error) {
                console.error('Error polling trip status:', error);
                pollCount++;
                if (pollCount >= maxPolls) {
                    setVerificationStatus('pending');
                    setIsVerifying(false);
                    return true;
                }
                return false;
            }
        };
        
        // Start polling immediately
        const startPolling = async () => {
            const shouldStop = await pollTripStatus();
            
            if (!shouldStop) {
                // Poll every second
                const pollInterval = setInterval(async () => {
                    const shouldStop = await pollTripStatus();
                    if (shouldStop) {
                        clearInterval(pollInterval);
                    }
                }, 1000);
                
                return () => clearInterval(pollInterval);
            }
        };
        
        startPolling();
    }, [tripId]);

    useEffect(() => {
        // Only start countdown after verification is done
        if (!isVerifying) {
            const timer = setInterval(() => {
                setCountdown((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        // Redirect to trip details page
                        navigate(`/trips/${tripId}`);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [isVerifying, tripId, navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
                {/* Success Icon */}
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                        <svg 
                            className="w-12 h-12 text-green-600" 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path 
                                strokeLinecap="round" 
                                strokeLinejoin="round" 
                                strokeWidth={2} 
                                d="M5 13l4 4L19 7" 
                            />
                        </svg>
                    </div>
                </div>

                {/* Success Message */}
                <h1 className="text-3xl font-bold text-center text-gray-800 mb-4">
                    Payment Successful!
                </h1>
                
                {/* Verification Status */}
                {isVerifying && (
                    <div className="flex items-center justify-center space-x-2 mb-6">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        <p className="text-center text-gray-600">
                            Verifying payment with our servers...
                        </p>
                    </div>
                )}
                
                {!isVerifying && verificationStatus === 'confirmed' && (
                    <p className="text-center text-gray-600 mb-6">
                        Your trip has been confirmed! Your guide will be ready to meet you at the scheduled time.
                    </p>
                )}
                
                {!isVerifying && verificationStatus === 'pending' && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                        <p className="text-center text-yellow-800 text-sm">
                            Payment received! Your trip is being confirmed. This may take a few moments.
                        </p>
                    </div>
                )}

                {/* Session Info (for debugging) */}
                {sessionId && !isVerifying && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                        <p className="text-xs text-gray-500 text-center break-all">
                            Payment ID: {sessionId.substring(0, 20)}...
                        </p>
                    </div>
                )}

                {/* What's Next */}
                {!isVerifying && verificationStatus === 'confirmed' && (
                    <div className="bg-blue-50 rounded-lg p-4 mb-6">
                        <h3 className="font-semibold text-blue-900 mb-2">What's next?</h3>
                        <ul className="text-sm text-blue-700 space-y-1">
                            <li>✓ You'll receive a confirmation email</li>
                            <li>✓ Your guide will contact you soon</li>
                            <li>✓ Check trip details for more information</li>
                        </ul>
                    </div>
                )}

                {/* Redirect Message */}
                {!isVerifying && (
                    <div className="text-center">
                        <p className="text-gray-500 text-sm mb-4">
                            Redirecting to trip details in <span className="font-bold text-gray-700">{countdown}</span> seconds...
                        </p>
                        
                        {/* Manual Navigation Button */}
                        <button
                            onClick={() => navigate(`/trips/${tripId}`)}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
                        >
                            View Trip Details Now
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
