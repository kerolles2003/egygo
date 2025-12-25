import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTouristTrip, useCancelTrip as useTouristCancelTrip, useTripGuides, useSelectGuide, useInitiateCall } from '../../hooks/queries/useTouristQueries';
import { useGuideTrip, useAcceptTrip, useRejectTrip, useCompleteTrip, useGuideJoinCall, useCancelTrip as useGuideCancelTrip, useProposeChange } from '../../hooks/queries/useGuideQueries';
import { useAuth } from '../../features/auth/AuthContext';
import { tripService } from '../../api/services/tripService';
import { useTripSocket } from '../../hooks/useTripSocket';
import type { Guide } from '../../types';
import { MessageCircle } from 'lucide-react';
import { TripChat } from '../../components/chat/TripChat';

export const TripDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const isTourist = user?.role === 'tourist';
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [showChat, setShowChat] = useState(false);

    // Hooks must be called unconditionally
    const { data: touristTrip, isLoading: loadingTourist } = useTouristTrip(id!, { enabled: isTourist });
    const { data: guideTrip, isLoading: loadingGuide } = useGuideTrip(id!, { enabled: !isTourist });

    const trip = isTourist ? touristTrip?.data : guideTrip?.data;

    // Get token for socket authentication
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    // Setup real-time socket connection for trip status updates
    useTripSocket({
        tripId: id!,
        token,
        enabled: !!id && !!trip,
        onStatusUpdate: (data) => {
            console.log('[TripDetail] Real-time status update received:', data);
            
            // Update the trip in React Query cache
            const queryKey = isTourist ? ['tourist', 'trips', id] : ['guide', 'trips', id];
            
            queryClient.setQueryData(queryKey, (oldData: any) => {
                if (!oldData?.data) return oldData;
                
                return {
                    ...oldData,
                    data: {
                        ...oldData.data,
                        status: data.status,
                        ...(data.paymentStatus && { paymentStatus: data.paymentStatus }),
                        ...(data.confirmedAt && { confirmedAt: data.confirmedAt }),
                        ...(data.cancelledAt && { cancelledAt: data.cancelledAt }),
                        ...(data.cancelledBy && { cancelledBy: data.cancelledBy }),
                    }
                };
            });
        }
    });

    // Fetch guides ONLY if tourist and status is selecting_guide or awaiting_call
    // Never fetch for payment/confirmed/completed trips to avoid unnecessary backend calls
    const shouldFetchGuides = Boolean(
        isTourist && 
        trip?.status && 
        (trip.status === 'selecting_guide' || trip.status === 'awaiting_call') &&
        trip.paymentStatus !== 'paid' && 
        trip.paymentStatus !== 'pending'
    );
    
    const { data: guidesData, isLoading: loadingGuides } = useTripGuides(id!, {
        enabled: shouldFetchGuides,
        refetchOnWindowFocus: false, // Don't refetch on window focus
        refetchOnReconnect: false,   // Don't refetch on reconnect
    });

    const touristCancelTrip = useTouristCancelTrip();
    const guideCancelTrip = useGuideCancelTrip();
    const acceptTrip = useAcceptTrip();
    const rejectTrip = useRejectTrip();
    const completeTrip = useCompleteTrip();
    const selectGuide = useSelectGuide();
    const initiateCall = useInitiateCall();
    const guideJoinCall = useGuideJoinCall();
    const proposeChange = useProposeChange();

    const isLoading = isTourist ? loadingTourist : loadingGuide;

    if (isLoading) return <div>Loading details...</div>;
    if (!trip) return <div>Trip not found</div>;

    // Debug logging for payment button visibility
    console.log('[TripDetail] Debug payment button:', {
        isTourist,
        status: trip.status,
        paymentStatus: trip.paymentStatus,
        negotiatedPrice: trip.negotiatedPrice,
        shouldShowPayButton: isTourist && trip.status === 'awaiting_payment' && trip.paymentStatus !== 'paid'
    });

    const handleCancel = async () => {
        if (confirm('Are you sure you want to cancel this trip?')) {
            if (isTourist) {
                await touristCancelTrip.mutateAsync(trip._id);
            } else {
                await guideCancelTrip.mutateAsync(trip._id);
            }
            navigate('/trips');
        }
    };

    const handleAccept = async () => {
        try {
            await acceptTrip.mutateAsync(trip._id);
            alert("Trip accepted!");
        } catch (error) {
            console.error("Failed to accept trip", error);
            alert("Failed to accept trip");
        }
    };

    const handleReject = async () => {
        const reason = prompt("Please provide a reason for rejection:");
        if (reason) {
            try {
                await rejectTrip.mutateAsync({ id: trip._id, reason });
                alert("Trip rejected");
            } catch (error) {
                console.error("Failed to reject trip", error);
                alert("Failed to reject trip");
            }
        }
    };

    const handleComplete = async () => {
        if (confirm("Mark trip as completed?")) {
            await completeTrip.mutateAsync(trip._id);
        }
    };

    const handleSelectGuide = async (guideId: string) => {
        try {
            await selectGuide.mutateAsync({ tripId: trip._id, guideId });
            // Query invalidation handles refresh
        } catch (error) {
            console.error("Failed to select guide", error);
            alert("Failed to select guide");
        }
    };

    const handleStartCall = async () => {
        // Add pre-flight checks
        if (!trip._id) {
            alert("Error: Trip ID is missing");
            return;
        }

        if (!trip.selectedGuide) {
            alert("Error: No guide has been selected for this trip. Please select a guide first.");
            return;
        }

        if (trip.status !== 'awaiting_call' && trip.status !== 'selecting_guide') {
            alert(`Error: Cannot start call. Trip status is "${trip.status}". Expected "awaiting_call".`);
            return;
        }

        try {
            console.log("Initiating call for trip:", trip._id);
            const result = await initiateCall.mutateAsync(trip._id);
            console.log("Call initiation result:", result);
            
            if (result.callId) {
                navigate(`/calls/${result.callId}?tripId=${trip._id}`);
            } else {
                console.error("No callId returned", result);
                alert("Failed to start call: No call ID returned from server");
            }
        } catch (error: any) {
            console.error("Failed to initiate call - Full error:", error);
            console.error("Error response:", error?.response);
            console.error("Error data:", error?.response?.data);
            
            let errorMessage = "Failed to initiate call. Please try again.";
            
            // Handle validation errors (422)
            if (error?.response?.status === 422 && error?.response?.data?.errors) {
                const errors = error.response.data.errors;
                console.error("Validation errors:", errors);
                console.error("Validation errors details:", JSON.stringify(errors, null, 2));
                const errorMessages = errors.map((e: any) => {
                    const field = e.field || e.path || 'unknown';
                    const msg = e.msg || e.message || 'validation error';
                    return `${field}: ${msg}`;
                });
                errorMessage = `Validation failed:\n${errorMessages.join('\n')}`;
            } else if (error?.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error?.message) {
                errorMessage = error.message;
            }
            
            // Add specific error messages for common issues
            if (error?.response?.status === 401) {
                errorMessage = "Your session has expired. Please log in again.";
            } else if (error?.response?.status === 404) {
                errorMessage = "Trip not found. Please refresh the page.";
            } else if (error?.response?.status === 400) {
                errorMessage = error?.response?.data?.message || "Invalid request. Please check trip details.";
            }
            
            alert(errorMessage);
        }
    };

    const handlePayNow = async () => {
        if (!trip?._id) {
            alert('Error: Trip ID is missing');
            return;
        }

        setPaymentLoading(true);
        try {
            console.log('[Payment] Creating checkout session for trip:', trip._id);
            console.log('[Payment] Trip data:', {
                status: trip.status,
                paymentStatus: trip.paymentStatus,
                negotiatedPrice: trip.negotiatedPrice,
                selectedGuide: trip.selectedGuide
            });
            
            const response = await tripService.createCheckoutSession(trip._id);
            
            console.log('[Payment] Full response:', response);
            
            if (response.success && response.data?.checkoutUrl) {
                console.log('[Payment] Redirecting to Stripe Checkout:', response.data.checkoutUrl);
                // Redirect to Stripe Checkout
                window.location.href = response.data.checkoutUrl;
            } else {
                console.error('[Payment] Invalid response:', response);
                alert('Failed to create payment session. Please try again.');
                setPaymentLoading(false);
            }
        } catch (error: any) {
            console.error('[Payment] Full error object:', error);
            console.error('[Payment] Error response:', error?.response);
            
            let errorMessage = 'Failed to create payment session. Please try again.';
            
            if (error?.response?.data?.message) {
                errorMessage = error.response.data.message;
            } else if (error?.message) {
                errorMessage = error.message;
            }
            
            console.error('[Payment] Error message:', errorMessage);
            alert(errorMessage);
            setPaymentLoading(false);
        }
    };

    const handleGuideJoinCall = async () => {
        try {
            // Get callId from either meta.callId or the latest callSession
            const callId = trip.meta?.callId || trip.callSessions?.[trip.callSessions.length - 1]?.callId;
            
            if (!callId) {
                alert("No active call found for this trip");
                return;
            }
            await guideJoinCall.mutateAsync(callId);
            navigate(`/calls/${callId}?tripId=${trip._id}`);
        } catch (error) {
            console.error("Failed to join call", error);
            alert("Failed to join call");
        }
    };

    const handleProposeChange = async () => {
        // TODO: Add a modal for propose change with form fields
        // For now, show an alert
        alert('Propose Change feature: This would open a modal to modify itinerary or start time');
    };

    return (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg max-w-7xl mx-auto my-8">
            <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                <div>
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Trip Details</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">
                        Status: <span className={`font-bold uppercase ${trip.status === 'completed' ? 'text-green-600' :
                            trip.status === 'cancelled' || trip.status === 'rejected' ? 'text-red-600' :
                                trip.status === 'in_progress' || trip.status === 'confirmed' ? 'text-blue-600' : 'text-amber-600'
                            }`}>{trip.status.replace(/_/g, ' ')}</span>
                    </p>
                </div>
                {trip.guide && (
                    <div className="flex items-center">
                        <span className="mr-2 text-sm text-gray-500">Guide:</span>
                        <span className="font-medium">{(trip.guide as any).user?.name || (trip.guide as any).name || 'Unknown'}</span>
                    </div>
                )}
            </div>

            <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                <dl className="sm:divide-y sm:divide-gray-200">
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Start Time</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            {new Date(trip.startAt).toLocaleString()}
                        </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Meeting Point</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            {trip.meetingPoint?.address || trip.meetingAddress}
                        </dd>
                    </div>
                    <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                        <dt className="text-sm font-medium text-gray-500">Notes</dt>
                        <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                            {trip.notes || 'None'}
                        </dd>
                    </div>
                    {trip.negotiatedPrice && (
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 bg-green-50">
                            <dt className="text-sm font-medium text-gray-500">Agreed Price</dt>
                            <dd className="mt-1 text-sm font-bold text-green-700 sm:mt-0 sm:col-span-2">
                                {trip.negotiatedPrice} EGP
                            </dd>
                        </div>
                    )}

                    {/* Guide Selection Section */}
                    {isTourist && trip.status === 'selecting_guide' && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-gray-50">
                            <h4 className="text-lg font-medium text-gray-900 mb-4">Select a Guide</h4>
                            {loadingGuides ? (
                                <div className="text-gray-500">Loading available guides...</div>
                            ) : (
                                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {guidesData?.data?.map((guide: Guide) => (
                                        <div key={guide._id} className="bg-white border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex items-center space-x-4 mb-4">
                                                <div className="h-12 w-12 rounded-full bg-gray-200 overflow-hidden">
                                                    {guide.user.avatar?.url ? (
                                                        <img src={guide.user.avatar.url} alt={guide.user.name} className="h-full w-full object-cover" />
                                                    ) : (
                                                        <span className="flex items-center justify-center h-full text-gray-500 text-xl font-bold">
                                                            {guide.user.name.charAt(0)}
                                                        </span>
                                                    )}
                                                </div>
                                                <div>
                                                    <h5 className="font-bold text-gray-900">{guide.user.name}</h5>
                                                    <div className="flex items-center text-sm text-gray-500">
                                                        <span className="text-amber-500 mr-1">★</span>
                                                        {guide.rating} ({guide.totalTrips} trips)
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-sm text-gray-600 mb-4 line-clamp-2">
                                                {guide.bio || 'No bio available'}
                                            </div>
                                            <div className="text-sm font-medium text-gray-900 mb-4">
                                                {guide.pricePerHour} EGP / hour
                                            </div>
                                            <button
                                                onClick={() => handleSelectGuide(guide._id)}
                                                disabled={selectGuide.isPending}
                                                className="w-full bg-amber-500 text-white py-2 rounded-lg font-medium hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50"
                                            >
                                                {selectGuide.isPending ? 'Selecting...' : 'Select Guide'}
                                            </button>
                                        </div>
                                    ))}
                                    {(!guidesData?.data || guidesData.data.length === 0) && (
                                        <div className="col-span-full text-center text-gray-500 py-8">
                                            No guides found matching your criteria.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Call Initiation Section - Tourist */}
                    {isTourist && trip.status === 'awaiting_call' && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-blue-50 border-t border-blue-100">
                            <div className="flex flex-col sm:flex-row items-center justify-between">
                                <div>
                                    <h4 className="text-lg font-medium text-blue-900">Ready to Call Guide</h4>
                                    <p className="text-blue-700 mt-1">Please call the guide to discuss the trip details and agree on a price.</p>
                                </div>
                                <button
                                    onClick={handleStartCall}
                                    disabled={initiateCall.isPending}
                                    className="mt-4 sm:mt-0 bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 shadow-lg"
                                >
                                    {initiateCall.isPending ? 'Starting Call...' : 'Start Call'}
                                </button>
                                <button
                                    onClick={() => setShowChat(true)}
                                    className="mt-4 sm:mt-0 sm:ml-4 bg-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 shadow-lg flex items-center gap-2"
                                >
                                    <MessageCircle className="w-5 h-5" />
                                    Chat with Guide
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Call Join Section - Guide */}
                    {!isTourist && trip.status === 'awaiting_call' && !(trip.meta?.callId || trip.callSessions?.[trip.callSessions.length - 1]?.callId) && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-yellow-50 border-t border-yellow-100">
                            <div className="flex flex-col items-center justify-center text-center">
                                <div>
                                    <h4 className="text-lg font-medium text-yellow-900">Waiting for Tourist to Start Call</h4>
                                    <p className="text-yellow-700 mt-1">
                                        The tourist needs to initiate the call. You will be notified when they start the call.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowChat(true)}
                                    className="mt-4 bg-amber-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 shadow-lg flex items-center gap-2"
                                >
                                    <MessageCircle className="w-5 h-5" />
                                    Chat with Tourist
                                </button>
                            </div>
                        </div>
                    )}

                    {!isTourist && (trip.status === 'awaiting_call' || trip.status === 'in_call') && (trip.meta?.callId || trip.callSessions?.[trip.callSessions.length - 1]?.callId) && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-green-50 border-t border-green-100">
                            <div className="flex flex-col sm:flex-row items-center justify-between">
                                <div>
                                    <h4 className="text-lg font-medium text-green-900">
                                        {trip.status === 'in_call' ? 'Call in Progress' : 'Incoming Call Request'}
                                    </h4>
                                    <p className="text-green-700 mt-1">
                                        {trip.status === 'in_call' 
                                            ? 'The tourist is waiting for you to join the call.' 
                                            : 'The tourist has requested a call to discuss trip details.'}
                                    </p>
                                </div>
                                <button
                                    onClick={handleGuideJoinCall}
                                    disabled={guideJoinCall.isPending}
                                    className="mt-4 sm:mt-0 bg-green-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 shadow-lg"
                                >
                                    {guideJoinCall.isPending ? 'Joining Call...' : 'Join Call'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Payment Section - Tourist */}
                    {isTourist && trip.status === 'awaiting_payment' && trip.paymentStatus !== 'paid' && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-amber-50 border-t border-amber-100">
                            <div className="flex flex-col sm:flex-row items-center justify-between">
                                <div className="flex-1">
                                    <h4 className="text-lg font-medium text-amber-900">Payment Required</h4>
                                    <p className="text-amber-700 mt-1">
                                        The guide has accepted your trip request. Please complete the payment to confirm your booking.
                                    </p>
                                    {trip.negotiatedPrice && (
                                        <p className="text-amber-900 mt-2 font-bold text-xl">
                                            Amount: {trip.negotiatedPrice} {trip.currency?.toUpperCase() || 'EGP'}
                                        </p>
                                    )}
                                    <p className="text-amber-600 text-sm mt-2">
                                        Secure payment powered by Stripe
                                    </p>
                                </div>
                                <button
                                    onClick={handlePayNow}
                                    disabled={paymentLoading}
                                    className="mt-4 sm:mt-0 bg-amber-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex items-center space-x-2"
                                >
                                    {paymentLoading ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Processing...</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                                                <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                                            </svg>
                                            <span>Pay Now</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Payment Confirmed Message - Tourist */}
                    {isTourist && trip.status === 'confirmed' && trip.paymentStatus === 'paid' && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-green-50 border-t border-green-100">
                            <div className="flex items-center space-x-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                    <h4 className="text-lg font-medium text-green-900">Payment Confirmed</h4>
                                    <p className="text-green-700 mt-1">
                                        Your trip is confirmed! The guide will be ready to meet you at the scheduled time.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Awaiting Payment Message - Guide */}
                    {!isTourist && trip.status === 'awaiting_payment' && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-blue-50 border-t border-blue-100">
                            <div className="flex items-center space-x-3">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                    <h4 className="text-lg font-medium text-blue-900">Awaiting Payment</h4>
                                    <p className="text-blue-700 mt-1">
                                        You have accepted this trip. The tourist is being asked to complete the payment. You will be notified once payment is confirmed.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="py-4 sm:py-5 sm:px-6 flex flex-wrap gap-3 bg-gray-50 border-t border-gray-200">
                        {/* Tourist Actions */}
                        {isTourist && (trip.status === 'pending' || trip.status === 'selecting_guide' || trip.status === 'awaiting_call') && (
                            <button
                                onClick={handleCancel}
                                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                            >
                                Cancel Trip
                            </button>
                        )}

                        {/* Guide Actions - Pending Confirmation (After Call) */}
                        {!isTourist && trip.status === 'pending_confirmation' && (
                            <>
                                <button
                                    onClick={handleAccept}
                                    disabled={acceptTrip.isPending}
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {acceptTrip.isPending ? 'Accepting...' : 'Accept Trip'}
                                </button>
                                <button
                                    onClick={handleReject}
                                    disabled={rejectTrip.isPending}
                                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {rejectTrip.isPending ? 'Rejecting...' : 'Reject Trip'}
                                </button>
                                <button
                                    onClick={handleProposeChange}
                                    disabled={proposeChange.isPending}
                                    className="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    Propose Changes
                                </button>
                            </>
                        )}

                        {/* Guide Actions - Old Pending Status (Backward Compatibility) */}
                        {!isTourist && trip.status === 'pending' && (
                            <>
                                <button
                                    onClick={handleAccept}
                                    disabled={acceptTrip.isPending}
                                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {acceptTrip.isPending ? 'Accepting...' : 'Accept Trip'}
                                </button>
                                <button
                                    onClick={handleReject}
                                    disabled={rejectTrip.isPending}
                                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {rejectTrip.isPending ? 'Rejecting...' : 'Reject Trip'}
                                </button>
                            </>
                        )}

                        {/* Guide Actions - Confirmed/In Progress */}
                        {!isTourist && (trip.status === 'confirmed' || trip.status === 'awaiting_payment') && (
                            <>
                                <button
                                    onClick={handleProposeChange}
                                    disabled={proposeChange.isPending}
                                    className="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    Propose Changes
                                </button>
                                <button
                                    onClick={handleCancel}
                                    disabled={guideCancelTrip.isPending}
                                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {guideCancelTrip.isPending ? 'Cancelling...' : 'Cancel Trip'}
                                </button>
                            </>
                        )}

                        {/* Guide Actions - In Progress */}
                        {!isTourist && trip.status === 'in_progress' && (
                            <>
                                <button
                                    onClick={handleComplete}
                                    disabled={completeTrip.isPending}
                                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {completeTrip.isPending ? 'Completing...' : 'Complete Trip'}
                                </button>
                                <button
                                    onClick={handleCancel}
                                    disabled={guideCancelTrip.isPending}
                                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
                                >
                                    {guideCancelTrip.isPending ? 'Cancelling...' : 'Cancel Trip'}
                                </button>
                            </>
                        )}
                    </div>
                </dl>
            </div>
            
            {/* Chat Modal - Show for both tourist and guide when guide is selected */}
            {trip.selectedGuide && (
                <TripChat 
                    trip={trip} 
                    isOpen={showChat} 
                    onClose={() => setShowChat(false)} 
                />
            )}
        </div>
    );
};
