import { useParams, useNavigate } from 'react-router-dom';
import { useTouristTrip, useCancelTrip, useTripGuides, useSelectGuide, useInitiateCall } from '../../hooks/queries/useTouristQueries';
import { useGuideTrip, useAcceptTrip, useRejectTrip, useCompleteTrip, useGuideJoinCall } from '../../hooks/queries/useGuideQueries';
import { useAuth } from '../../features/auth/AuthContext';
import type { Guide } from '../../types';

export const TripDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isTourist = user?.role === 'tourist';

    // Hooks must be called unconditionally
    const { data: touristTrip, isLoading: loadingTourist } = useTouristTrip(id!, { enabled: isTourist });
    const { data: guideTrip, isLoading: loadingGuide } = useGuideTrip(id!, { enabled: !isTourist });

    const trip = isTourist ? touristTrip?.data : guideTrip?.data;

    // Fetch guides only if tourist and status is selecting_guide
    const { data: guidesData, isLoading: loadingGuides } = useTripGuides(id!, {
        enabled: isTourist && trip?.status === 'selecting_guide'
    });

    const cancelTrip = useCancelTrip();
    const acceptTrip = useAcceptTrip();
    const rejectTrip = useRejectTrip();
    const completeTrip = useCompleteTrip();
    const selectGuide = useSelectGuide();
    const initiateCall = useInitiateCall();
    const guideJoinCall = useGuideJoinCall();

    const isLoading = isTourist ? loadingTourist : loadingGuide;

    if (isLoading) return <div>Loading details...</div>;
    if (!trip) return <div>Trip not found</div>;

    const handleCancel = async () => {
        if (confirm('Are you sure you want to cancel?')) {
            await cancelTrip.mutateAsync(trip._id);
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
        try {
            const result = await initiateCall.mutateAsync(trip._id);
            if (result.callId) {
                navigate(`/calls/${result.callId}?tripId=${trip._id}`);
            } else {
                console.error("No callId returned", result);
                alert("Failed to start call: No call ID returned");
            }
        } catch (error) {
            console.error("Failed to initiate call", error);
            alert("Failed to initiate call");
        }
    };

    const handleGuideJoinCall = async () => {
        try {
            if (!trip.callId) {
                alert("No active call found for this trip");
                return;
            }
            await guideJoinCall.mutateAsync(trip.callId);
            navigate(`/calls/${trip.callId}?tripId=${trip._id}`);
        } catch (error) {
            console.error("Failed to join call", error);
            alert("Failed to join call");
        }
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
                            </div>
                        </div>
                    )}

                    {/* Call Join Section - Guide */}
                    {!isTourist && trip.status === 'awaiting_call' && !trip.callId && (
                        <div className="py-4 sm:py-5 sm:px-6 bg-yellow-50 border-t border-yellow-100">
                            <div className="flex flex-col items-center justify-center text-center">
                                <div>
                                    <h4 className="text-lg font-medium text-yellow-900">Waiting for Tourist to Start Call</h4>
                                    <p className="text-yellow-700 mt-1">
                                        The tourist needs to initiate the call. You will be notified when they start the call.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {!isTourist && (trip.status === 'awaiting_call' || trip.status === 'in_call') && trip.callId && (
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

                    {/* Actions */}
                    <div className="py-4 sm:py-5 sm:px-6 flex space-x-4 bg-gray-50 border-t border-gray-200">
                        {isTourist && (trip.status === 'pending' || trip.status === 'selecting_guide') && (
                            <button
                                onClick={handleCancel}
                                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                            >
                                Cancel Request
                            </button>
                        )}
                        {!isTourist && (trip.status === 'pending' || trip.status === 'pending_confirmation') && (
                            <>
                                <button
                                    onClick={handleAccept}
                                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                                >
                                    Accept Trip
                                </button>
                                <button
                                    onClick={handleReject}
                                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                                >
                                    Reject Trip
                                </button>
                            </>
                        )}
                        {!isTourist && trip.status === 'in_progress' && (
                            <button
                                onClick={handleComplete}
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                            >
                                Complete Trip
                            </button>
                        )}
                    </div>
                </dl>
            </div>
        </div>
    );
};
