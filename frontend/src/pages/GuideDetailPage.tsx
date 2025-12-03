import { useParams } from 'react-router-dom';
import { usePublicGuide } from '../hooks/queries/useGuideQueries';
import { Star, MapPin, Globe, Award, Calendar } from 'lucide-react';

export const GuideDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { data, isLoading, error } = usePublicGuide(id || '');

    // Normalize data
    const guide = data?.data;

    if (isLoading) return (
        <div className="flex justify-center items-center min-h-[50vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
        </div>
    );

    if (error || !guide) return (
        <div className="flex justify-center items-center min-h-[50vh] text-red-500">
            Guide not found or error loading profile.
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container mx-auto px-4">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden max-w-5xl mx-auto">
                    {/* Header / Cover */}
                    <div className="h-48 bg-gradient-to-r from-amber-500 to-orange-600 relative">
                        <div className="absolute -bottom-16 left-8">
                            <img
                                src={guide.user?.avatar?.url || 'https://placehold.co/400x400?text=Guide'}
                                alt={guide.user?.name}
                                className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover bg-white"
                            />
                        </div>
                    </div>

                    <div className="pt-20 px-8 pb-8">
                        <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">{guide.user?.name}</h1>
                                <div className="flex items-center text-gray-600 mb-4">
                                    <MapPin className="w-4 h-4 mr-1" />
                                    <span>Cairo, Egypt</span>
                                    <span className="mx-2">•</span>
                                    <Star className="w-4 h-4 text-amber-400 mr-1 fill-current" />
                                    <span className="font-semibold text-gray-900">{guide.rating}</span>
                                    <span className="text-gray-500 ml-1">({guide.totalTrips} trips)</span>
                                </div>
                                <div className="flex flex-wrap gap-2 mb-6">
                                    {guide.languages?.map((lang: string, index: number) => (
                                        <span key={index} className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-sm font-medium border border-amber-100">
                                            {lang}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col items-end gap-3">
                                <div className="text-center bg-gray-50 px-6 py-3 rounded-xl border border-gray-100">
                                    <span className="block text-2xl font-bold text-amber-600">${guide.pricePerHour}</span>
                                    <span className="text-sm text-gray-500">per hour</span>
                                </div>
                                <button className="px-8 py-3 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/30 w-full md:w-auto">
                                    Book Now
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8 border-t border-gray-100 pt-8">
                            <div className="md:col-span-2 space-y-8">
                                <section>
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">About Me</h2>
                                    <p className="text-gray-600 leading-relaxed">
                                        {guide.bio || "No bio available."}
                                    </p>
                                </section>

                                <section>
                                    <h2 className="text-xl font-bold text-gray-900 mb-4">Credentials</h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {guide.isLicensed && (
                                            <div className="flex items-center p-4 bg-green-50 rounded-lg text-green-700 border border-green-100">
                                                <Award className="w-5 h-5 mr-3" />
                                                <span className="font-medium">Licensed Guide</span>
                                            </div>
                                        )}
                                        {guide.canEnterArchaeologicalSites && (
                                            <div className="flex items-center p-4 bg-blue-50 rounded-lg text-blue-700 border border-blue-100">
                                                <Globe className="w-5 h-5 mr-3" />
                                                <span className="font-medium">Archaeological Access</span>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </div>

                            <div className="space-y-6">
                                <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                                    <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                                        <Calendar className="w-5 h-5 mr-2 text-amber-500" />
                                        Availability
                                    </h3>
                                    <p className="text-gray-600 text-sm mb-4">
                                        Contact me to check my availability for your preferred dates.
                                    </p>
                                    <button className="w-full py-2 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
                                        Send Message
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GuideDetailPage;
