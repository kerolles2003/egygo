import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export const PaymentSuccessPage = () => {
    const { tripId } = useParams<{ tripId: string }>();
    const navigate = useNavigate();

    useEffect(() => {
        // Wait 2 seconds then redirect to trip details
        // Webhook will update trip status, socket will notify TripDetails page
        const timer = setTimeout(() => {
            navigate(`/trips/${tripId}`);
        }, 2000);

        return () => clearTimeout(timer);
    }, [tripId, navigate]);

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
                
                <p className="text-center text-gray-600 mb-6">
                    Your payment has been processed successfully. Your trip is being confirmed.
                </p>

                {/* What's Next */}
                <div className="bg-blue-50 rounded-lg p-4 mb-6">
                    <h3 className="font-semibold text-blue-900 mb-2">What's next?</h3>
                    <ul className="text-sm text-blue-700 space-y-1">
                        <li>✓ You'll receive a confirmation email</li>
                        <li>✓ Your guide will contact you soon</li>
                        <li>✓ Check trip details for more information</li>
                    </ul>
                </div>

                {/* Redirect Message */}
                <div className="text-center">
                    <div className="flex items-center justify-center space-x-2 mb-4">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        <p className="text-gray-500 text-sm">
                            Redirecting to trip details...
                        </p>
                    </div>
                    
                    {/* Manual Navigation Button */}
                    <button
                        onClick={() => navigate(`/trips/${tripId}`)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
                    >
                        View Trip Details Now
                    </button>
                </div>
            </div>
        </div>
    );
};
