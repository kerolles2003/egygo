import { usePlaces } from '../hooks/queries/usePlaceQueries';
import type { Place } from '../types';
import { Link } from 'react-router-dom';
import { MapPin, Star, Search, Filter } from 'lucide-react';
import { useState } from 'react';
import { imageUrl } from '../utils/imageUtils';

const PlaceListPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const { data, isLoading, error } = usePlaces({ q: searchQuery });

    // Normalize data
    const places: Place[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
            ? data.data
            : [];

    if (isLoading) return (
        <div className="flex justify-center items-center min-h-[50vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
        </div>
    );

    if (error) return (
        <div className="flex justify-center items-center min-h-[50vh] text-red-500">
            Error loading places. Please try again later.
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Explore Egypt's Wonders</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Discover ancient temples, vibrant markets, and breathtaking landscapes.
                    </p>
                </div>

                {/* Search and Filter */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-12">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search places..."
                                className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button className="flex items-center justify-center px-6 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 font-medium text-gray-700 transition-colors">
                            <Filter className="w-5 h-5 mr-2" />
                            Filters
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {places.map((place) => (
                        <Link to={`/places/${place._id}`} key={place._id} className="block group">
                            <div className="bg-white shadow-lg rounded-xl overflow-hidden transition-transform duration-300 group-hover:-translate-y-1 h-full flex flex-col">
                                <div className="relative h-64 overflow-hidden">
                                    {place.images?.[0] ? (
                                        <img
                                            src={imageUrl(place.images[0])}
                                            alt={place.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                            <span className="text-gray-400">No image available</span>
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-gray-900 flex items-center shadow-sm">
                                        <Star className="w-4 h-4 text-amber-400 mr-1 fill-current" />
                                        {place.rating || 'New'}
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                </div>
                                <div className="p-6 flex-1 flex flex-col">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                                            {place.name}
                                        </h3>
                                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full capitalize shrink-0 ml-2">
                                            {place.category}
                                        </span>
                                    </div>
                                    <div className="flex items-center text-gray-500 text-sm mb-4">
                                        <MapPin className="w-4 h-4 mr-1 shrink-0" />
                                        <span className="truncate">{place.location?.address}</span>
                                    </div>
                                    {place.description && (
                                        <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-1">
                                            {place.description}
                                        </p>
                                    )}
                                    <div className="mt-auto pt-4 border-t border-gray-100 flex justify-between items-center">
                                        <span className="text-sm text-gray-500">{place.reviewsCount} reviews</span>
                                        <span className="text-amber-600 font-medium text-sm group-hover:translate-x-1 transition-transform">
                                            View Details →
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {places.length === 0 && (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="mb-4 text-gray-300">
                            <Search className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No places found</h3>
                        <p className="text-gray-500">Try adjusting your search to find what you're looking for.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PlaceListPage;
