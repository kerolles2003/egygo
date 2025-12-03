import { useParams } from 'react-router-dom';
import { usePlace } from '../hooks/queries/usePlaceQueries';

export const PlaceDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { data, isLoading, error } = usePlace(id || '');
    const place = data?.data;

    if (isLoading) return <div className="flex justify-center items-center min-h-[50vh]">Loading...</div>;
    if (error || !place) return <div className="text-center text-red-500 mt-8">Place not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="bg-white shadow-xl rounded-2xl overflow-hidden">
                {/* Hero Section */}
                <div className="relative h-[500px]">
                    {place.images?.[0] ? (
                        <img src={place.images[0].url} alt={place.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-400 text-xl">No image available</span>
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end">
                        <div className="p-8 text-white w-full">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h1 className="text-5xl font-bold mb-2">{place.name}</h1>
                                    <p className="text-xl opacity-90 flex items-center">
                                        📍 {place.location.address}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end">
                                    <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg mb-2">
                                        <span className="text-2xl font-bold">⭐ {place.rating}</span>
                                        <span className="text-sm ml-2">({place.reviewsCount} reviews)</span>
                                    </div>
                                    <span className="bg-blue-600 px-4 py-1 rounded-full capitalize">
                                        {place.category}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <h2 className="text-2xl font-bold mb-4">About</h2>
                        <p className="text-gray-700 text-lg leading-relaxed mb-8">
                            {place.description}
                        </p>

                        {/* Gallery if more images */}
                        {place.images && place.images.length > 1 && (
                            <div className="mb-8">
                                <h3 className="text-xl font-bold mb-4">Gallery</h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                    {place.images.slice(1).map((img, index) => (
                                        <img
                                            key={index}
                                            src={img.url}
                                            alt={`${place.name} ${index + 2}`}
                                            className="rounded-lg h-48 w-full object-cover hover:opacity-90 transition-opacity cursor-pointer"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tags */}
                        {place.tags && place.tags.length > 0 && (
                            <div className="mb-8">
                                <h3 className="text-xl font-bold mb-4">Tags</h3>
                                <div className="flex flex-wrap gap-2">
                                    {place.tags.map((tag, index) => (
                                        <span key={index} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100">
                            <h3 className="text-xl font-bold mb-4">Location</h3>
                            {/* Map placeholder or static map could go here */}
                            <div className="bg-gray-200 h-48 rounded-lg flex items-center justify-center mb-4">
                                <span className="text-gray-500">Map View</span>
                            </div>
                            <p className="text-gray-600">{place.location.address}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
