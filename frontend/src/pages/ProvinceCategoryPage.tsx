import { useParams, Link } from 'react-router-dom';
import { useProvince, useProvincePlaces } from '../hooks/queries/usePlaceQueries';
import type { Place } from '../types';

const categoryInfo: Record<string, { title: string; icon: string; description: string }> = {
    archaeological: {
        title: 'Archaeological Sites',
        icon: '🏛️',
        description: 'Discover ancient monuments, temples, and historical treasures'
    },
    entertainment: {
        title: 'Entertainment',
        icon: '🎡',
        description: 'Enjoy parks, museums, and fun activities for all ages'
    },
    hotels: {
        title: 'Hotels & Accommodation',
        icon: '🏨',
        description: 'Find the perfect place to stay during your visit'
    },
    events: {
        title: 'Events & Activities',
        icon: '🎉',
        description: 'Experience tours, shows, and unique activities'
    },
    all: {
        title: 'All Places',
        icon: '📍',
        description: 'Browse all attractions and destinations'
    }
};

export const ProvinceCategoryPage = () => {
    const { slug, category } = useParams<{ slug: string; category: string }>();
    const { data: provinceData, isLoading: isProvinceLoading } = useProvince(slug || '');
    const { data: placesData, isLoading: isPlacesLoading } = useProvincePlaces(slug || '', { limit: 100 });

    const province = provinceData?.data;
    // Handle both paginated response and direct array response
    const allPlaces = Array.isArray(placesData?.data) 
        ? placesData.data 
        : ((placesData?.data as unknown as { places?: Place[]; data?: Place[] } | undefined)?.places || (placesData?.data as unknown as { data?: Place[] } | undefined)?.data || []);
    
    // Filter places by category
    const filteredPlaces = category === 'all' 
        ? allPlaces 
        : Array.isArray(allPlaces) 
            ? allPlaces.filter((place: Place) => place.type === category)
            : [];

    const categoryDetails = categoryInfo[category || 'all'] || categoryInfo.all;

    if (isProvinceLoading || isPlacesLoading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }
    
    if (!province) return <div className="text-center text-red-500 mt-8">Province not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Breadcrumb */}
            <nav className="mb-6 text-sm">
                <ol className="flex items-center space-x-2 text-gray-600">
                    <li><Link to="/provinces" className="hover:text-blue-600">Provinces</Link></li>
                    <li>/</li>
                    <li><Link to={`/provinces/${slug}`} className="hover:text-blue-600">{province.name}</Link></li>
                    <li>/</li>
                    <li className="text-gray-900 font-semibold">{categoryDetails.title}</li>
                </ol>
            </nav>

            {/* Category Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-8 mb-8 text-white shadow-xl">
                <div className="flex items-center gap-4 mb-4">
                    <span className="text-6xl">{categoryDetails.icon}</span>
                    <div>
                        <h1 className="text-4xl font-bold mb-2">
                            {categoryDetails.title} in {province.name}
                        </h1>
                        <p className="text-lg opacity-90">{categoryDetails.description}</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 mt-4">
                    <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
                        {filteredPlaces.length} {filteredPlaces.length === 1 ? 'Place' : 'Places'} Found
                    </span>
                </div>
            </div>

            {/* Quick Category Navigation */}
            <div className="mb-8">
                <div className="flex gap-3 overflow-x-auto pb-2">
                    <Link
                        to={`/provinces/${slug}/all`}
                        className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                            category === 'all' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        📍 All Places
                    </Link>
                    <Link
                        to={`/provinces/${slug}/archaeological`}
                        className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                            category === 'archaeological' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        🏛️ Archaeological
                    </Link>
                    <Link
                        to={`/provinces/${slug}/entertainment`}
                        className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                            category === 'entertainment' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        🎡 Entertainment
                    </Link>
                    <Link
                        to={`/provinces/${slug}/hotels`}
                        className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                            category === 'hotels' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        🏨 Hotels
                    </Link>
                    <Link
                        to={`/provinces/${slug}/events`}
                        className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
                            category === 'events' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        🎉 Events
                    </Link>
                </div>
            </div>

            {/* Places Grid */}
            {filteredPlaces.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPlaces.map((place: Place) => (
                        <Link to={`/places/${place._id}`} key={place._id} className="block group">
                            <div className="bg-white shadow-lg rounded-xl overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-2 h-full flex flex-col">
                                <div className="relative h-56 overflow-hidden">
                                    {place.images?.[0] ? (
                                        <img
                                            src={typeof place.images[0] === 'string' ? place.images[0] : place.images[0].url}
                                            alt={place.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                                            <span className="text-white text-4xl">{categoryDetails.icon}</span>
                                        </div>
                                    )}
                                    {place.rating && (
                                        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                                            <span className="text-yellow-500">⭐</span>
                                            <span className="font-semibold text-sm">{place.rating}</span>
                                        </div>
                                    )}
                                    <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-gray-800 text-xs px-3 py-1 rounded-full capitalize font-semibold">
                                        {place.type}
                                    </span>
                                </div>
                                <div className="p-5 flex-1 flex flex-col">
                                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                                        {place.name}
                                    </h3>
                                    {place.description && (
                                        <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-1">
                                            {place.description}
                                        </p>
                                    )}
                                    <div className="space-y-2 text-sm text-gray-600">
                                        {place.address && (
                                            <div className="flex items-start gap-2">
                                                <span className="text-gray-400 shrink-0">📍</span>
                                                <span className="line-clamp-1">{place.address}</span>
                                            </div>
                                        )}
                                        {place.openingHours && (
                                            <div className="flex items-center gap-2">
                                                <span className="text-gray-400">🕐</span>
                                                <span className="line-clamp-1">{place.openingHours}</span>
                                            </div>
                                        )}
                                        {place.ticketPrice !== undefined && (
                                            <div className="flex items-center justify-between pt-3 border-t">
                                                <span className="text-gray-500">Entry Fee:</span>
                                                <span className="font-bold text-blue-600 text-lg">
                                                    {place.ticketPrice === 0 ? 'Free' : `${place.ticketPrice} EGP`}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-gray-50 rounded-lg">
                    <div className="text-6xl mb-4">🔍</div>
                    <h3 className="text-2xl font-bold text-gray-700 mb-2">No Places Found</h3>
                    <p className="text-gray-500 mb-6">
                        There are no {categoryDetails.title.toLowerCase()} available in {province.name} yet.
                    </p>
                    <Link 
                        to={`/provinces/${slug}`}
                        className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                    >
                        ← Back to {province.name}
                    </Link>
                </div>
            )}
        </div>
    );
};
