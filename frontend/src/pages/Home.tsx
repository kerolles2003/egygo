import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, ArrowRight, Compass, AlertCircle } from 'lucide-react';
import { useProvinces, usePlaces } from '../hooks/queries/usePlaceQueries';
import type { Place, Province } from '../types';
import { imageUrl } from '../utils/imageUtils';

const Home = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch data
    const {
        data: provincesData,
        isLoading: isLoadingProvinces,
        isError: isErrorProvinces
    } = useProvinces({ limit: 6 });

    const {
        data: placesData,
        isLoading: isLoadingPlaces,
        isError: isErrorPlaces
    } = usePlaces({ limit: 8 });

    // Normalize data to ensure we always have an array
    // This handles cases where the API returns [ ... ] or { data: [ ... ] }
    const provinces: Province[] = Array.isArray(provincesData)
        ? provincesData
        : Array.isArray(provincesData?.data)
            ? provincesData.data
            : [];

    const places: Place[] = Array.isArray(placesData)
        ? placesData
        : Array.isArray(placesData?.data)
            ? placesData.data
            : [];

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/places?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    // Error UI Component
    const ErrorMessage = ({ message }: { message: string }) => (
        <div className="flex items-center justify-center p-8 bg-red-50 rounded-xl text-red-600 border border-red-100">
            <AlertCircle className="w-6 h-6 mr-2" />
            <span>{message}</span>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <div className="relative h-[600px] flex items-center justify-center overflow-hidden">
                {/* Background with overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 to-purple-900/80 z-10" />
                <div
                    className="absolute inset-0 bg-cover bg-center z-0"
                    style={{ backgroundImage: 'url("https://images.unsplash.com/photo-1539650116455-251d9a0d630e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80")' }}
                />

                <div className="relative z-20 container mx-auto px-4 text-center text-white">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6">
                        Discover Egypt's <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                            Hidden Gems
                        </span>
                    </h1>
                    <p className="text-xl md:text-2xl mb-10 text-gray-200 max-w-2xl mx-auto">
                        Explore ancient history, vibrant culture, and breathtaking landscapes with local experts.
                    </p>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="max-w-3xl mx-auto relative">
                        <div className="relative flex items-center">
                            <Search className="absolute left-4 text-gray-400 w-6 h-6" />
                            <input
                                type="text"
                                placeholder="Search for places, provinces, or experiences..."
                                className="w-full py-4 pl-14 pr-4 rounded-full text-gray-900 text-lg focus:outline-none focus:ring-4 focus:ring-amber-400/50 shadow-2xl"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <button
                                type="submit"
                                className="absolute right-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-full font-semibold transition-colors"
                            >
                                Explore
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Featured Provinces */}
            <section className="py-20 container mx-auto px-4">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Explore by Province</h2>
                        <p className="text-gray-600">Find the best destinations in each governorate</p>
                    </div>
                    <Link to="/provinces" className="text-amber-600 font-semibold flex items-center hover:text-amber-700">
                        View All <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                </div>

                {isErrorProvinces ? (
                    <ErrorMessage message="Failed to load provinces. Please try again later." />
                ) : isLoadingProvinces ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {provinces.map((province) => (
                            <Link
                                key={province._id}
                                to={`/provinces/${province.slug}`}
                                className="group relative h-80 rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-300"
                            >
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                                <img
                                    src={province.coverImage || 'https://placehold.co/400x300'}
                                    alt={province.name}
                                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                <div className="absolute bottom-0 left-0 p-6 z-20 text-white">
                                    <h3 className="text-2xl font-bold mb-1">{province.name}</h3>
                                    <p className="text-gray-300 line-clamp-2 text-sm">{province.description}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>

            {/* Popular Places */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-16">
                        <span className="text-amber-600 font-semibold tracking-wider uppercase text-sm">Top Rated</span>
                        <h2 className="text-4xl font-bold text-gray-900 mt-2">Popular Destinations</h2>
                    </div>

                    {isErrorPlaces ? (
                        <ErrorMessage message="Failed to load popular places. Please try again later." />
                    ) : isLoadingPlaces ? (
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="h-80 bg-gray-100 rounded-xl animate-pulse" />
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {places.map((place) => (
                                <Link
                                    key={place._id}
                                    to={`/places/${place._id}`}
                                    className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden border border-gray-100 group"
                                >
                                    <div className="relative h-48 overflow-hidden">
                                        <img
                                            src={imageUrl(place.images?.[0]) || 'https://placehold.co/400x300'}
                                            alt={place.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-gray-900 flex items-center shadow-sm">
                                            <Star className="w-3 h-3 text-amber-400 mr-1 fill-current" />
                                            {place.rating || 'New'}
                                        </div>
                                    </div>
                                    <div className="p-5">
                                        <div className="text-xs font-semibold text-amber-600 mb-2 uppercase tracking-wide">
                                            {place.category}
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-2 truncate">{place.name}</h3>
                                        <div className="flex items-center text-gray-500 text-sm">
                                            <MapPin className="w-4 h-4 mr-1" />
                                            <span className="truncate">{place.location?.address || 'Egypt'}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    <div className="text-center mt-12">
                        <Link
                            to="/places"
                            className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-full text-white bg-gray-900 hover:bg-gray-800 md:py-4 md:text-lg md:px-10 transition-colors"
                        >
                            <Compass className="w-5 h-5 mr-2" />
                            Explore All Places
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-amber-50">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                        Plan Your Dream Trip to Egypt
                    </h2>
                    <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
                        Connect with local guides, discover hidden gems, and create unforgettable memories.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link
                            to="/auth/register"
                            className="px-8 py-3 bg-amber-500 text-white rounded-full font-bold hover:bg-amber-600 transition-colors shadow-lg hover:shadow-amber-500/30"
                        >
                            Get Started
                        </Link>
                        <Link
                            to="/guides"
                            className="px-8 py-3 bg-white text-gray-900 border border-gray-200 rounded-full font-bold hover:bg-gray-50 transition-colors"
                        >
                            Find a Guide
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
