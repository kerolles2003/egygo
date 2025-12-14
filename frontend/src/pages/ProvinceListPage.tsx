import { useProvinces } from '../hooks/queries/usePlaceQueries';
import type { Province } from '../types';
import { Link } from 'react-router-dom';

const ProvinceListPage = () => {
    const { data, isLoading, error } = useProvinces();
    const provinces = data?.data;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }
    
    if (error) return <div className="text-red-500 text-center mt-8">Error loading provinces</div>;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16">
                <div className="container mx-auto px-4">
                    <h1 className="text-5xl font-bold mb-4">Discover Egypt's Provinces</h1>
                    <p className="text-xl opacity-90 max-w-2xl">
                        Explore the rich history, vibrant culture, and stunning attractions across Egypt's beautiful governorates
                    </p>
                    <div className="mt-6 flex items-center gap-4">
                        <span className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-semibold">
                            🗺️ {provinces?.length || 0} Provinces
                        </span>
                    </div>
                </div>
            </div>

            {/* Provinces Grid */}
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {provinces?.map((province: Province) => (
                        <Link to={`/provinces/${province.slug}`} key={province._id} className="block group">
                            <div className="bg-white shadow-lg rounded-xl overflow-hidden transition-all duration-300 group-hover:shadow-2xl group-hover:-translate-y-2 h-full">
                                <div className="relative h-64 overflow-hidden">
                                    {province.coverImage ? (
                                        <img
                                            src={province.coverImage}
                                            alt={province.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                                            <span className="text-white text-6xl font-bold">{province.name.charAt(0)}</span>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                                    <div className="absolute bottom-0 left-0 right-0 p-6">
                                        <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-300 transition-colors">
                                            {province.name}
                                        </h3>
                                    </div>
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                                        Explore →
                                    </div>
                                </div>
                                <div className="p-6">
                                    {province.description && (
                                        <p className="text-gray-600 text-sm line-clamp-3 mb-4">
                                            {province.description}
                                        </p>
                                    )}
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-blue-600 font-semibold group-hover:underline">
                                            View Attractions
                                        </span>
                                        <span className="text-gray-400">
                                            →
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {provinces?.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-lg shadow">
                        <div className="text-6xl mb-4">🗺️</div>
                        <h3 className="text-2xl font-bold text-gray-700 mb-2">No Provinces Yet</h3>
                        <p className="text-gray-500">Check back soon for exciting destinations!</p>
                    </div>
                )}
            </div>

            {/* Info Section */}
            <div className="bg-blue-50 py-12 mt-8">
                <div className="container mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
                        <div>
                            <div className="text-4xl mb-2">🏛️</div>
                            <h4 className="font-bold text-gray-800 mb-1">Archaeological Sites</h4>
                            <p className="text-gray-600 text-sm">Ancient monuments & temples</p>
                        </div>
                        <div>
                            <div className="text-4xl mb-2">🎡</div>
                            <h4 className="font-bold text-gray-800 mb-1">Entertainment</h4>
                            <p className="text-gray-600 text-sm">Parks & attractions</p>
                        </div>
                        <div>
                            <div className="text-4xl mb-2">🏨</div>
                            <h4 className="font-bold text-gray-800 mb-1">Hotels</h4>
                            <p className="text-gray-600 text-sm">Luxury & budget stays</p>
                        </div>
                        <div>
                            <div className="text-4xl mb-2">🎉</div>
                            <h4 className="font-bold text-gray-800 mb-1">Events</h4>
                            <p className="text-gray-600 text-sm">Tours & experiences</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProvinceListPage;
