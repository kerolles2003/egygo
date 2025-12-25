import { useGuideTrips, useGuideProfile, useIncomingCalls } from '../../hooks/queries/useGuideQueries';
import { Link, useNavigate } from 'react-router-dom';
import { Phone, Video, Image as ImageIcon } from 'lucide-react';
import { useGuideTripsSocket } from '../../hooks/useGuideTripsSocket';

export const GuideDashboard = () => {
    const { data: profile } = useGuideProfile();
    const { data: trips } = useGuideTrips();
    const { data: incomingCalls } = useIncomingCalls();
    const navigate = useNavigate();

    // Get token for socket authentication
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

    // Setup real-time socket connection for trip list updates
    const { isConnected } = useGuideTripsSocket({
        token,
        enabled: true,
        onUpdate: (data) => {
            console.log('[GuideDashboard] Real-time trip update received:', data);
            // The hook automatically invalidates queries, causing a refetch
        }
    });

    const pendingTrips = trips?.data.filter(t => t.status === 'pending' || t.status === 'pending_confirmation') || [];
    const activeCalls = incomingCalls?.data || [];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Guide Dashboard</h1>
                
                {/* Real-time connection indicator */}
                <div className="flex items-center gap-2 text-sm">
                    <div className={`h-2 w-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-300'}`}></div>
                    <span className={isConnected ? 'text-green-600' : 'text-gray-400'}>
                        {isConnected ? 'Live Updates Active' : 'Connecting...'}
                    </span>
                </div>
            </div>

            {/* Incoming Call Notification */}
            {activeCalls.length > 0 && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 animate-pulse">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <Phone className="h-6 w-6 text-red-500 mr-3" />
                            <div>
                                <h3 className="text-lg font-medium text-red-800">Incoming Video Call!</h3>
                                <p className="text-sm text-red-700">
                                    {activeCalls[0].touristUser?.name} is calling about trip to {activeCalls[0].tripId?.meetingAddress}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate(`/calls/${activeCalls[0]._id}`)}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-red-700 flex items-center"
                        >
                            <Video className="w-4 h-4 mr-2" />
                            Join Call
                        </button>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Trips</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{profile?.data.totalTrips || 0}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Rating</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{profile?.data.rating || 'N/A'}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Pending Requests</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{pendingTrips.length}</dd>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white shadow sm:rounded-lg p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Link
                        to="/guide/gallery"
                        className="flex items-center gap-3 p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <ImageIcon className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-900">Gallery</h4>
                            <p className="text-sm text-gray-500">
                                {profile?.data.gallery?.length || 0} images
                            </p>
                        </div>
                    </Link>
                </div>
            </div>

            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Requests</h3>
                </div>
                <div className="border-t border-gray-200">
                    <ul className="divide-y divide-gray-200">
                        {pendingTrips.map((trip) => (
                            <li key={trip._id} className="px-4 py-4 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <p className="text-sm font-medium text-indigo-600 truncate">
                                            {trip.tourist.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {trip.status.replace(/_/g, ' ')}
                                        </p>
                                    </div>
                                    <Link to={`/trips/${trip._id}`} className="text-sm text-gray-500 hover:text-gray-700">
                                        View Details
                                    </Link>
                                </div>
                            </li>
                        ))}
                        {pendingTrips.length === 0 && (
                            <li className="px-4 py-4 text-center text-gray-500">No pending requests</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};
