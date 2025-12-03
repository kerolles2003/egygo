import { useGuideTrips, useGuideProfile } from '../../hooks/queries/useGuideQueries';
import { Link } from 'react-router-dom';

export const GuideDashboard = () => {
    const { data: profile } = useGuideProfile();
    const { data: trips } = useGuideTrips();

    const pendingTrips = trips?.data.filter(t => t.status === 'pending') || [];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Guide Dashboard</h1>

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

            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Recent Requests</h3>
                </div>
                <div className="border-t border-gray-200">
                    <ul className="divide-y divide-gray-200">
                        {pendingTrips.map((trip) => (
                            <li key={trip._id} className="px-4 py-4 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-indigo-600 truncate">
                                        {trip.tourist.name}
                                    </p>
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
