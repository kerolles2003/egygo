import { useState } from 'react';
import { useTouristGuides } from '../hooks/queries/useTouristQueries';
import { Link } from 'react-router-dom';
import { Star, MapPin, Search, Filter } from 'lucide-react';
import type { Guide } from '../types';

export const GuideListPage = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const { data, isLoading, error } = useTouristGuides({ q: searchQuery });

    // Normalize data
    const guides: Guide[] = Array.isArray(data)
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
            Error loading guides. Please try again later.
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4">
                {/* Header Section */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">Find Your Perfect Guide</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Connect with local experts who can show you the real Egypt.
                        From historical sites to hidden gems.
                    </p>
                </div>

                {/* Search and Filter Section */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-12">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search by name, language, or city..."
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

                {/* Guides Grid */}
                {guides.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {guides.map((guide) => (
                            <Link
                                key={guide._id}
                                to={`/guides/${guide._id}`}
                                className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group border border-gray-100"
                            >
                                <div className="relative h-64 overflow-hidden">
                                    <img
                                        src={guide.user?.avatar?.url || 'https://placehold.co/400x400?text=Guide'}
                                        alt={guide.user?.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-bold text-gray-900 flex items-center shadow-sm">
                                        <Star className="w-4 h-4 text-amber-400 mr-1 fill-current" />
                                        {guide.rating || 'New'}
                                    </div>
                                </div>

                                <div className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900 mb-1">{guide.user?.name}</h3>
                                            <div className="flex items-center text-gray-500 text-sm">
                                                <MapPin className="w-4 h-4 mr-1" />
                                                Cairo, Egypt {/* Placeholder for location if not in guide object */}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <span className="block text-lg font-bold text-amber-600">${guide.pricePerHour}</span>
                                            <span className="text-xs text-gray-500">/ hour</span>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <div className="flex flex-wrap gap-2">
                                            {guide.languages?.map((lang, index) => (
                                                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md font-medium">
                                                    {lang}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <p className="text-gray-600 text-sm line-clamp-2 mb-6">
                                        {guide.bio || `Hi, I'm ${guide.user?.name}. I'm a professional guide ready to show you around!`}
                                    </p>

                                    <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                                        <span className="text-sm text-gray-500">
                                            <strong>{guide.totalTrips || 0}</strong> trips completed
                                        </span>
                                        <span className="text-amber-600 font-semibold text-sm group-hover:translate-x-1 transition-transform inline-flex items-center">
                                            View Profile
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="mb-4 text-gray-300">
                            <Search className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No guides found</h3>
                        <p className="text-gray-500">Try adjusting your search or filters to find what you're looking for.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GuideListPage;
