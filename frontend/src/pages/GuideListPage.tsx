import { useState } from 'react';
import { useTouristGuides } from '../hooks/queries/useTouristQueries';
import { Link } from 'react-router-dom';
import { Star, MapPin, Search, Globe, Briefcase } from 'lucide-react';
import type { Guide, Province } from '../types';

export default function GuideListPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const { data, isLoading, error } = useTouristGuides({ q: searchQuery });

    const guides: Guide[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
            ? data.data
            : [];

    const getProvinceName = (province: Province | string | undefined): string => {
        if (!province) return 'Egypt';
        if (typeof province === 'string') return 'Egypt';
        return province.name || 'Egypt';
    };

    const getProvinceNames = (provinces: (Province | string)[] | undefined): string => {
        if (!provinces || provinces.length === 0) return 'Multiple regions';
        const names = provinces.slice(0, 2).map(p => {
            if (typeof p === 'string') return '';
            return p.name || '';
        }).filter(Boolean);
        if (provinces.length > 2) {
            return names.join(', ') + ` +${provinces.length - 2}`;
        }
        return names.join(', ') || 'Egypt';
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-amber-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen text-center px-4">
                <div className="text-red-500 text-xl font-semibold mb-4">Failed to load guides</div>
                <p className="text-gray-600">Please try again later</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white py-8 md:py-12">
            <div className="container mx-auto px-4 max-w-7xl">
                <div className="text-center mb-10">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                        Discover Expert Guides
                    </h1>
                    <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
                        Connect with professional local guides who bring Egypt's history and culture to life
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-lg p-4 md:p-6 mb-10">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search guides by name, language, or expertise..."
                            className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-gray-200 focus:border-amber-500 focus:ring-4 focus:ring-amber-100 outline-none transition-all text-gray-700"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {guides.length > 0 ? (
                    <>
                        <div className="mb-6 text-gray-600">
                            <span className="font-semibold text-gray-900">{guides.length}</span> guides available
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                            {guides.map((guide) => (
                                <Link
                                    key={guide._id}
                                    to={`/guides/${guide._id}`}
                                    className="bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden group border border-gray-100"
                                >
                                    <div className="relative h-72 overflow-hidden bg-gray-200">
                                        <img
                                            src={(guide as any).photo?.url || guide.user?.avatar?.url || guide.gallery?.[0]?.url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'}
                                            alt={guide.user?.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            onError={(e) => {
                                                e.currentTarget.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400';
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0"></div>
                                        <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-bold text-gray-900 flex items-center shadow-lg">
                                            <Star className="w-4 h-4 text-amber-500 mr-1 fill-amber-500" />
                                            {guide.rating ? guide.rating.toFixed(1) : 'New'}
                                        </div>
                                        {guide.isVerified && (
                                            <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
                                                Verified
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-6">
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex-1">
                                                <h3 className="text-xl font-bold text-gray-900 mb-1 line-clamp-1">
                                                    {guide.user?.name || guide.name}
                                                </h3>
                                                <div className="flex items-center text-gray-500 text-sm">
                                                    <MapPin className="w-4 h-4 mr-1 flex-shrink-0" />
                                                    <span className="line-clamp-1">{getProvinceNames(guide.provinces as any)}</span>
                                                </div>
                                            </div>
                                            <div className="text-right ml-2">
                                                <span className="block text-2xl font-bold text-amber-600">
                                                    ${guide.pricePerHour}
                                                </span>
                                                <span className="text-xs text-gray-500">per hour</span>
                                            </div>
                                        </div>

                                        {guide.bio && (
                                            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                                {guide.bio}
                                            </p>
                                        )}

                                        <div className="mb-4">
                                            <div className="flex flex-wrap gap-1.5">
                                                {guide.languages?.slice(0, 3).map((lang, index) => (
                                                    <span key={index} className="px-3 py-1 bg-amber-50 text-amber-700 text-xs rounded-full font-medium border border-amber-200">
                                                        <Globe className="w-3 h-3 inline mr-1" />
                                                        {lang}
                                                    </span>
                                                ))}
                                                {guide.languages && guide.languages.length > 3 && (
                                                    <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">
                                                        +{guide.languages.length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                                            <div className="flex items-center">
                                                <Briefcase className="w-3.5 h-3.5 mr-1" />
                                                <span>{guide.totalTrips || 0} trips</span>
                                            </div>
                                            {guide.canEnterArchaeologicalSites && (
                                                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                                                    Archaeological Sites
                                                </span>
                                            )}
                                        </div>

                                        <div className="pt-4 border-t border-gray-100">
                                            <button className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-lg transition-colors">
                                                View Profile
                                            </button>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                        <div className="mb-4 text-gray-300">
                            <Search className="w-16 h-16 mx-auto" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">No guides found</h3>
                        <p className="text-gray-500">Try adjusting your search to find guides</p>
                    </div>
                )}
            </div>
        </div>
    );
}
