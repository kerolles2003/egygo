import { useParams, useNavigate } from 'react-router-dom';
import { useTripGuides, useSelectGuide } from '../../hooks/queries/useTouristQueries';
import { Star, MapPin, Globe, DollarSign, User } from 'lucide-react';
import { useState } from 'react';

export const TripGuidesPage = () => {
    const { tripId } = useParams<{ tripId: string }>();
    const navigate = useNavigate();
    const { data, isLoading, error } = useTripGuides(tripId || '');
    const selectGuide = useSelectGuide();
    const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);

    if (isLoading) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
            </div>
        );
    }

    if (error) {
        const isAuthError = (error as any).response?.status === 401 || (error as any).response?.status === 403;

        return (
            <div className="min-h-screen flex justify-center items-center bg-gray-50">
                <div className="text-center p-8 bg-white rounded-xl shadow-sm max-w-md mx-4">
                    {isAuthError ? (
                        <>
                            <h2 className="text-xl font-bold text-red-600 mb-2">Access Denied</h2>
                            <p className="text-gray-600 mb-6">
                                {(error as any).response?.data?.message || 'You must be logged in as a tourist to search for guides.'}
                            </p>
                            <button
                                onClick={() => navigate('/login')}
                                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                            >
                                Go to Login
                            </button>
                        </>
                    ) : (
                        <>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">Error loading guides</h2>
                            <p className="text-gray-600">{(error as any).message || 'Please try again later.'}</p>
                        </>
                    )}
                </div>
            </div>
        );
    }

    if (!data) return null;

    const { data: guides, trip } = data;

    const handleSelectGuide = async (guideId: string) => {
        if (!tripId) return;
        setSelectedGuideId(guideId);
        try {
            await selectGuide.mutateAsync({ tripId, guideId });
            navigate(`/trips/${tripId}/call`);
        } catch (err) {
            console.error('Failed to select guide:', err);
            setSelectedGuideId(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Select Your Guide</h1>
                    <p className="mt-2 text-gray-600">
                        We found {guides.length} guides available for your trip to {trip.meetingAddress || 'Cairo'}.
                    </p>
                </div>

                {(!guides || guides.length === 0) ? (
                    <div className="bg-white rounded-xl shadow-sm p-8 text-center">
                        <User className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">No guides found</h3>
                        <p className="mt-1 text-sm text-gray-500">
                            Try adjusting your trip details or check back later.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {guides.map((guide) => (
                            <div
                                key={guide._id}
                                className={`bg-white rounded-xl shadow-sm overflow-hidden border-2 transition-all hover:shadow-md ${selectedGuideId === guide._id ? 'border-amber-500 ring-2 ring-amber-200' : 'border-transparent hover:border-gray-200'
                                    }`}
                            >
                                <div className="p-6">
                                    <div className="flex items-center space-x-4 mb-4">
                                        <div className="h-16 w-16 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                                            {guide.user.avatar?.url ? (
                                                <img src={guide.user.avatar.url} alt={guide.user.name} className="h-full w-full object-cover" />
                                            ) : (
                                                <User className="h-full w-full p-3 text-gray-400" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-gray-900">{guide.user.name}</h3>
                                            <div className="flex items-center text-amber-500 text-sm font-medium">
                                                <Star className="w-4 h-4 fill-current mr-1" />
                                                {guide.rating.toFixed(1)} ({guide.totalTrips} trips)
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-2 text-sm text-gray-600 mb-6">
                                        <div className="flex items-center">
                                            <Globe className="w-4 h-4 mr-2 text-gray-400" />
                                            {guide.languages.join(', ')}
                                        </div>
                                        <div className="flex items-center">
                                            <DollarSign className="w-4 h-4 mr-2 text-gray-400" />
                                            ${guide.pricePerHour}/hour
                                        </div>
                                        {(guide.provinces && guide.provinces.length > 0) ? (
                                            <div className="flex items-center">
                                                <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                                                <span className="truncate">
                                                    {guide.provinces.map((p: any) => p.name).join(', ')}
                                                </span>
                                            </div>
                                        ) : (guide.province && (
                                            <div className="flex items-center">
                                                <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                                                <span>{(guide.province as any).name || 'Unknown Province'}</span>
                                            </div>
                                        ))}
                                        {guide.location?.address && (
                                            <div className="flex items-center">
                                                <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                                                {guide.location.address}
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => handleSelectGuide(guide._id)}
                                        disabled={selectGuide.isPending}
                                        className="w-full py-2 px-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {selectGuide.isPending && selectedGuideId === guide._id ? 'Selecting...' : 'Select Guide'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
