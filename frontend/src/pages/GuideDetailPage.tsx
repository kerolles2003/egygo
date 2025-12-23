import { useParams, Link, useSearchParams, useNavigate } from 'react-router-dom';
import { usePublicGuide } from '../hooks/queries/useGuideQueries';
import { useSelectGuide } from '../hooks/queries/useTouristQueries';
import { useTripDetails } from '../hooks/queries/useTripQueries';
import { Star, MapPin, Globe, Award, Briefcase, ArrowLeft, CheckCircle, Map, MessageCircle, Video } from 'lucide-react';
import type { Guide, Province, Trip } from '../types';
import { TripChat } from '../components/chat/TripChat';
import { useState } from 'react';

export default function GuideDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const selectForTripId = searchParams.get('selectForTrip');
    const [showChat, setShowChat] = useState(false);
    const [isSelectingForChat, setIsSelectingForChat] = useState(false);
    
    const { data, isLoading, error } = usePublicGuide(id || '');
    const { data: tripData, refetch: refetchTrip } = useTripDetails(selectForTripId || '');
    const selectGuide = useSelectGuide();

    const guide = data?.data as Guide | undefined;
    const safeGuide: Guide | undefined = guide;
    const trip = tripData?.data as Trip | undefined;

    const handleSelectForTrip = async () => {
        if (!guide || !selectForTripId) return;
        
        // Check if this guide is already selected
        const isGuideSelected = trip?.selectedGuide?._id === guide._id || trip?.selectedGuide === guide._id || 
                               trip?.guide?._id === guide._id || trip?.guide === guide._id;
        
        if (isGuideSelected) {
            // Guide already selected, just navigate to call page
            navigate('/trips/' + selectForTripId + '/call');
            return;
        }
        
        try {
            await selectGuide.mutateAsync({ tripId: selectForTripId, guideId: guide._id });
            navigate('/trips/' + selectForTripId + '/call');
        } catch (err) {
            console.error('Failed to select guide:', err);
            alert('Failed to select guide. Please try again.');
        }
    };

    const handleOpenChat = async () => {
        if (!guide || !selectForTripId) return;
        
        // Check if this guide is already selected
        const isGuideSelected = trip?.selectedGuide?._id === guide._id || trip?.selectedGuide === guide._id || 
                               trip?.guide?._id === guide._id || trip?.guide === guide._id;
        
        if (!isGuideSelected) {
            // Select guide first, then open chat
            try {
                setIsSelectingForChat(true);
                await selectGuide.mutateAsync({ tripId: selectForTripId, guideId: guide._id });
                // Refetch trip data to get updated selectedGuide
                await refetchTrip();
                setShowChat(true);
            } catch (err) {
                console.error('Failed to select guide:', err);
                alert('Failed to start chat. Please try again.');
            } finally {
                setIsSelectingForChat(false);
            }
        } else {
            // Guide already selected, just open chat
            setShowChat(true);
        }
    };

    const getProvinceNames = (provinces: (Province | string)[] | undefined): string => {
        if (!provinces || provinces.length === 0) return 'Egypt';
        const names = provinces.map(p => {
            if (typeof p === 'string') return '';
            return p.name || '';
        }).filter(Boolean);
        return names.join(', ') || 'Egypt';
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-amber-600"></div>
            </div>
        );
    }

    if (error || !safeGuide) {
        return (
            <div className="flex flex-col justify-center items-center min-h-screen text-center px-4">
                <div className="text-red-500 text-xl font-semibold mb-4">Guide not found</div>
                <Link to="/guides" className="text-amber-600 hover:text-amber-700 font-medium">
                    Return to guides list
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                <Link
                    to={selectForTripId ? '/trips/' + selectForTripId + '/guides' : "/guides"}
                    className="inline-flex items-center text-gray-600 hover:text-amber-600 font-medium mb-6 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    {selectForTripId ? 'Back to guide selection' : 'Back to all guides'}
                </Link>

                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                    <div className="relative h-64 md:h-80 bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600">
                        <div className="absolute inset-0 bg-black/10"></div>
                        <div className="absolute -bottom-16 left-6 md:left-12">
                            <div className="relative">
                                <img
                                    src={(safeGuide as any).photo?.url || safeGuide.user?.avatar?.url || safeGuide.gallery?.[0]?.url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'}
                                    alt={safeGuide.user?.name || safeGuide.name}
                                    className="w-32 h-32 md:w-40 md:h-40 rounded-3xl border-8 border-white shadow-2xl object-cover bg-white"
                                    onError={(e) => {
                                        e.currentTarget.src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400';
                                    }}
                                />
                                {safeGuide.isVerified && (
                                    <div className="absolute -top-2 -right-2 bg-green-500 text-white p-2 rounded-full shadow-lg">
                                        <CheckCircle className="w-5 h-5" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="pt-20 md:pt-24 px-6 md:px-12 pb-8">
                        <div className="flex flex-col lg:flex-row justify-between items-start gap-6 mb-8">
                            <div className="flex-1">
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                                    {safeGuide.user?.name || safeGuide.name}
                                </h1>
                                <div className="flex flex-wrap items-center gap-4 text-gray-600 mb-4">
                                    <div className="flex items-center">
                                        <MapPin className="w-5 h-5 mr-1.5 text-amber-600" />
                                        <span className="font-medium">{getProvinceNames(safeGuide.provinces as any)}</span>
                                    </div>
                                    <div className="flex items-center bg-amber-50 px-3 py-1 rounded-full">
                                        <Star className="w-5 h-5 text-amber-500 mr-1.5 fill-amber-500" />
                                        <span className="font-bold text-gray-900">{safeGuide.rating?.toFixed(1) || 'New'}</span>
                                        <span className="text-gray-500 ml-1">({safeGuide.ratingCount || 0} reviews)</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Briefcase className="w-5 h-5 mr-1.5 text-gray-500" />
                                        <span><strong>{safeGuide.totalTrips || 0}</strong> trips completed</span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {safeGuide.languages?.map((lang: string, index: number) => (
                                        <span key={index} className="px-4 py-2 bg-amber-50 text-amber-700 rounded-full text-sm font-semibold border-2 border-amber-200 inline-flex items-center">
                                            <Globe className="w-4 h-4 mr-1.5" />
                                            {lang}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-3 lg:min-w-[200px]">
                                <div className="text-center bg-gradient-to-br from-amber-50 to-orange-50 px-8 py-4 rounded-2xl border-2 border-amber-200 shadow-lg w-full">
                                    <span className="block text-4xl font-bold text-amber-600">${safeGuide.pricePerHour}</span>
                                    <span className="text-sm text-gray-600 font-medium">per hour</span>
                                </div>
                                {selectForTripId ? (
                                    <div className="flex flex-col gap-3 w-full">
                                        <button
                                            onClick={handleSelectForTrip}
                                            disabled={selectGuide.isPending || isSelectingForChat}
                                            className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/30 w-full disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            <Video className="w-5 h-5" />
                                            {selectGuide.isPending ? 'Starting...' : 'Video Call'}
                                        </button>
                                        <button
                                            onClick={handleOpenChat}
                                            disabled={selectGuide.isPending || isSelectingForChat}
                                            className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-bold hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-500/30 w-full disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            <MessageCircle className="w-5 h-5" />
                                            {isSelectingForChat ? 'Opening...' : 'Chat First'}
                                        </button>
                                    </div>
                                ) : (
                                    <button className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl font-bold hover:from-amber-600 hover:to-orange-600 transition-all shadow-xl shadow-amber-500/30 w-full">
                                        Book This Guide
                                    </button>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-10 border-t-2 border-gray-100 pt-10">
                            <div className="lg:col-span-2 space-y-10">
                                <section>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                                        <div className="w-1 h-8 bg-amber-500 mr-3 rounded-full"></div>
                                        About
                                    </h2>
                                    <p className="text-gray-700 leading-relaxed text-lg">
                                        {safeGuide.bio || "No bio available."}
                                    </p>
                                </section>

                                {safeGuide.experienceYears && (
                                    <section className="bg-amber-50 p-6 rounded-2xl border border-amber-200">
                                        <div className="flex items-center gap-4">
                                            <Award className="w-12 h-12 text-amber-600" />
                                            <div>
                                                <p className="text-3xl font-bold text-amber-600">{safeGuide.experienceYears}</p>
                                                <p className="text-gray-700 font-medium">Years of Experience</p>
                                            </div>
                                        </div>
                                    </section>
                                )}

                                <section>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                                        <div className="w-1 h-8 bg-amber-500 mr-3 rounded-full"></div>
                                        Credentials & Specializations
                                    </h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {safeGuide.isVerified && (
                                            <div className="flex items-center p-5 bg-green-50 rounded-xl text-green-700 border-2 border-green-200">
                                                <CheckCircle className="w-6 h-6 mr-3 flex-shrink-0" />
                                                <span className="font-semibold">Verified Guide</span>
                                            </div>
                                        )}
                                        {safeGuide.isLicensed && (
                                            <div className="flex items-center p-5 bg-blue-50 rounded-xl text-blue-700 border-2 border-blue-200">
                                                <Award className="w-6 h-6 mr-3 flex-shrink-0" />
                                                <span className="font-semibold">Licensed Professional</span>
                                            </div>
                                        )}
                                        {safeGuide.canEnterArchaeologicalSites && (
                                            <div className="flex items-center p-5 bg-purple-50 rounded-xl text-purple-700 border-2 border-purple-200">
                                                <Map className="w-6 h-6 mr-3 flex-shrink-0" />
                                                <span className="font-semibold">Archaeological Sites Access</span>
                                            </div>
                                        )}
                                    </div>
                                </section>

                                {safeGuide.gallery && safeGuide.gallery.length > 0 && (
                                    <section>
                                        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                                            <div className="w-1 h-8 bg-amber-500 mr-3 rounded-full"></div>
                                            Photo Gallery
                                        </h2>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            {safeGuide.gallery.slice(0, 4).map((img, index) => (
                                                <div key={index} className="relative aspect-square rounded-xl overflow-hidden group">
                                                    <img
                                                        src={img.url}
                                                        alt={`Gallery ${index + 1}`}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                        onError={(e) => {
                                                            e.currentTarget.src = 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400';
                                                        }}
                                                    />
                                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors"></div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                )}

                                {safeGuide.location && safeGuide.location.coordinates && (
                                    <section>
                                        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                                            <div className="w-1 h-8 bg-amber-500 mr-3 rounded-full"></div>
                                            Location
                                        </h2>
                                        <div className="bg-gray-100 rounded-2xl p-8 border-2 border-gray-200 text-center">
                                            <MapPin className="w-12 h-12 text-amber-600 mx-auto mb-3" />
                                            <p className="text-gray-700 font-medium">
                                                Coordinates: {safeGuide.location.coordinates[1].toFixed(4)}, {safeGuide.location.coordinates[0].toFixed(4)}
                                            </p>
                                            <p className="text-sm text-gray-500 mt-2">Map preview coming soon</p>
                                        </div>
                                    </section>
                                )}
                            </div>

                            <div className="space-y-6">
                                <div className="bg-white p-6 rounded-2xl border-2 border-gray-200 shadow-lg sticky top-6">
                                    <h3 className="font-bold text-lg text-gray-900 mb-4">Quick Stats</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                                            <span className="text-gray-600">Rating</span>
                                            <div className="flex items-center">
                                                <Star className="w-5 h-5 text-amber-500 fill-amber-500 mr-1" />
                                                <span className="font-bold text-gray-900">{safeGuide.rating?.toFixed(1) || 'N/A'}</span>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                                            <span className="text-gray-600">Reviews</span>
                                            <span className="font-bold text-gray-900">{safeGuide.ratingCount || 0}</span>
                                        </div>
                                        <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                                            <span className="text-gray-600">Completed Trips</span>
                                            <span className="font-bold text-gray-900">{safeGuide.totalTrips || 0}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Languages</span>
                                            <span className="font-bold text-gray-900">{safeGuide.languages?.length || 0}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Chat Modal */}
            {selectForTripId && trip && showChat && (
                <TripChat 
                    trip={trip} 
                    isOpen={showChat} 
                    onClose={() => setShowChat(false)} 
                />
            )}
        </div>
    );
}
