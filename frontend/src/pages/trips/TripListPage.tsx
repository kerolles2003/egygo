
import { useTouristTrips } from '../../hooks/queries/useTouristQueries';
import { useGuideTrips } from '../../hooks/queries/useGuideQueries';
import { useAuth } from '../../features/auth/AuthContext';
import { Link } from 'react-router-dom';
import { useGuideTripsSocket } from '../../hooks/useGuideTripsSocket';

export const TripListPage = () => {
    const { user } = useAuth();
    const isTourist = user?.role === 'tourist';

    const { data: touristTrips, isLoading: loadingTourist } = useTouristTrips({ enabled: isTourist });
    const { data: guideTrips, isLoading: loadingGuide } = useGuideTrips(undefined, { enabled: !isTourist });

    const trips = isTourist ? touristTrips?.data : guideTrips?.data;
    const isLoading = isTourist ? loadingTourist : loadingGuide;

    // Get token for socket authentication
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    // Setup real-time socket connection for guide trip list updates
    // Only enable for guides, tourists use individual trip sockets on detail page
    useGuideTripsSocket({
        token,
        enabled: !isTourist && !!token,
        onUpdate: (data) => {
            console.log('[TripListPage] Real-time trip update received:', data);
            // The hook automatically invalidates queries, causing a refetch
        }
    });

    if (isLoading) return <div>Loading trips...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">My Trips</h1>
                {isTourist && (
                    <Link
                        to="/trips/create"
                        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                    >
                        Create Trip
                    </Link>
                )}
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {trips?.map((trip) => (
                        <li key={trip._id}>
                            <Link to={`/trips/${trip._id}`} className="block hover:bg-gray-50">
                                <div className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-indigo-600 truncate">
                                            {trip.meetingPoint?.address || trip.meetingAddress || 'No location'}
                                        </p>
                                        <div className="ml-2 flex-shrink-0 flex">
                                            <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                        ${trip.status === 'confirmed' || trip.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                    trip.status === 'pending' || trip.status === 'pending_confirmation' ? 'bg-yellow-100 text-yellow-800' :
                                                        trip.status === 'selecting_guide' ? 'bg-blue-100 text-blue-800' :
                                                            trip.status === 'awaiting_call' ? 'bg-purple-100 text-purple-800' :
                                                                trip.status === 'in_progress' ? 'bg-indigo-100 text-indigo-800' :
                                                                    trip.status === 'cancelled' || trip.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                                        'bg-gray-100 text-gray-800'}`}>
                                                {trip.status.replace('_', ' ')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="mt-2 sm:flex sm:justify-between">
                                        <div className="sm:flex">
                                            <p className="flex items-center text-sm text-gray-500">
                                                {new Date(trip.startAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        </li>
                    ))}
                    {trips?.length === 0 && (
                        <li className="px-4 py-4 text-center text-gray-500">No trips found</li>
                    )}
                </ul>
            </div>
        </div>
    );
};
