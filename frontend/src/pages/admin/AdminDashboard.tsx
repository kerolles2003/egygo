
import { usePendingGuides } from '../../hooks/queries/useAdminQueries';
import { Link } from 'react-router-dom';

export const AdminDashboard = () => {
    const { data: pendingGuides, isLoading } = usePendingGuides();

    if (isLoading) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>

            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Pending Guide Applications</h3>
                </div>
                <div className="border-t border-gray-200">
                    <ul className="divide-y divide-gray-200">
                        {pendingGuides?.data.map((guide) => (
                            <li key={guide._id} className="px-4 py-4 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-indigo-600 truncate">
                                            {guide.user.name}
                                        </p>
                                        <p className="text-sm text-gray-500">{guide.user.email}</p>
                                    </div>
                                    <Link
                                        to={`/admin/guides/${guide._id}`}
                                        className="text-sm text-gray-500 hover:text-gray-700"
                                    >
                                        Review Application
                                    </Link>
                                </div>
                            </li>
                        ))}
                        {pendingGuides?.data.length === 0 && (
                            <li className="px-4 py-4 text-center text-gray-500">No pending applications</li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};
