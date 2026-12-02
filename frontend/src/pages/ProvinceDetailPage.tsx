import { useParams, Link } from 'react-router-dom';
import { useProvince, useProvincePlaces } from '../hooks/queries/usePlaceQueries';
import type { Place } from '../types';

const placeCategories = [
    {
        type: 'archaeological',
        title: 'Archaeological Sites',
        icon: '🏛️',
        description: 'Ancient monuments and historical sites',
        color: 'bg-amber-100 text-amber-800 hover:bg-amber-200'
    },
    {
        type: 'entertainment',
        title: 'Entertainment',
        icon: '🎡',
        description: 'Fun activities and attractions',
        color: 'bg-purple-100 text-purple-800 hover:bg-purple-200'
    },
    {
        type: 'hotels',
        title: 'Hotels',
        icon: '🏨',
        description: 'Accommodation and lodging',
        color: 'bg-blue-100 text-blue-800 hover:bg-blue-200'
    },
    {
        type: 'events',
        title: 'Events & Activities',
        icon: '🎉',
        description: 'Tours, shows and experiences',
        color: 'bg-green-100 text-green-800 hover:bg-green-200'
    }
];

export const ProvinceDetailPage = () => {
    const { slug } = useParams<{ slug: string }>();
    const { data: provinceData, isLoading: isProvinceLoading, error: provinceError } = useProvince(slug || '');
    const { data: placesData, isLoading: isPlacesLoading, error: placesError } = useProvincePlaces(slug || '', { limit: 100 });

    const province = provinceData?.data;
    // Handle both paginated response and direct array response
    const places = Array.isArray(placesData?.data) 
        ? placesData.data 
        : ((placesData?.data as unknown as { places?: Place[]; data?: Place[] } | undefined)?.places || (placesData?.data as unknown as { data?: Place[] } | undefined)?.data || []);

    // Count places by type
    const placesByType = Array.isArray(places) 
        ? places.reduce((acc: Record<string, number>, place: Place) => {
            const type = place.type || 'other';
            acc[type] = (acc[type] || 0) + 1;
            return acc;
        }, {})
        : {};

    if (isProvinceLoading || isPlacesLoading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }
    
    if (provinceError) {
        return (
            <div className="text-center text-red-500 mt-8">
                <p>Error loading province: {provinceError.message}</p>
            </div>
        );
    }

    if (placesError) {
        return (
            <div className="text-center text-red-500 mt-8">
                <p>Error loading places: {placesError.message}</p>
            </div>
        );
    }
    
    if (!province) {
        return (
            <div className="text-center text-red-500 mt-8">
                <p>Province not found</p>
                <Link to="/provinces" className="text-blue-600 hover:underline mt-4 inline-block">
                    ← Back to Provinces
                </Link>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Province Header */}
            <div className="relative h-96 rounded-xl overflow-hidden mb-12 shadow-xl">
                {province.coverImage ? (
                    <img src={province.coverImage} alt={province.name} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <span className="text-white text-6xl font-bold">{province.name}</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end p-8">
                    <div className="text-white max-w-3xl">
                        <h1 className="text-5xl font-bold mb-4">{province.name}</h1>
                        <p className="text-lg opacity-90 leading-relaxed">{province.description}</p>
                        <div className="mt-4 flex items-center gap-4 text-sm">
                            <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                                📍 {places.length} Places
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Category Sections */}
            <div className="mb-12">
                <h2 className="text-3xl font-bold mb-8">Explore by Category</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {placeCategories.map((category) => {
                        const count = placesByType[category.type] || 0;
                        
                        return (
                            <Link 
                                key={category.type}
                                to={`/provinces/${slug}/${category.type}`}
                                className="block group"
                            >
                                <div className={`${category.color} rounded-xl p-6 shadow-lg transition-all duration-300 group-hover:shadow-xl group-hover:scale-105 h-full`}>
                                    <div className="text-5xl mb-4">{category.icon}</div>
                                    <h3 className="text-xl font-bold mb-2">{category.title}</h3>
                                    <p className="text-sm opacity-80 mb-4">{category.description}</p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-2xl font-bold">{count}</span>
                                        <span className="text-sm font-semibold group-hover:translate-x-1 transition-transform">
                                            View All →
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Featured Places Preview */}
            {places.length > 0 && (
                <div className="mb-12">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-3xl font-bold">Featured Places</h2>
                        <Link to={`/provinces/${slug}/all`} className="text-blue-600 hover:text-blue-800 font-semibold">
                            View All Places →
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {places.slice(0, 6).map((place: Place) => (
                            <Link to={`/places/${place._id}`} key={place._id} className="block group">
                                <div className="bg-white shadow-lg rounded-xl overflow-hidden transition-all duration-300 group-hover:shadow-xl group-hover:-translate-y-1 h-full flex flex-col">
                                    <div className="relative h-48 overflow-hidden">
                                        {place.images?.[0] ? (
                                            <img
                                                src={typeof place.images[0] === 'string' ? place.images[0] : place.images[0].url}
                                                alt={place.name}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                                <span className="text-gray-400">No image available</span>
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
                                            <p className="text-gray-600 text-sm line-clamp-2 mb-4 flex-1">
                                                {place.description}
                                            </p>
                                        )}
                                        <div className="flex items-center justify-between text-sm text-gray-500 mt-auto pt-4 border-t">
                                            <span className="flex items-center">
                                                ⭐ {place.rating || 'N/A'}
                                            </span>
                                            {place.ticketPrice !== undefined && (
                                                <span className="font-semibold text-blue-600">
                                                    {place.ticketPrice === 0 ? 'Free' : `${place.ticketPrice} EGP`}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
