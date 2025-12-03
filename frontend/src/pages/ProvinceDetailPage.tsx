import { useParams, Link } from 'react-router-dom';
import { useProvince, useProvincePlaces } from '../hooks/queries/usePlaceQueries';
import type { Place } from '../types';

export const ProvinceDetailPage = () => {
    const { slug } = useParams<{ slug: string }>();
    const { data: provinceData, isLoading: isProvinceLoading } = useProvince(slug || '');
    const { data: placesData, isLoading: isPlacesLoading } = useProvincePlaces(slug || '');

    const province = provinceData?.data;
    const places = placesData?.data;

    if (isProvinceLoading || isPlacesLoading) return <div className="flex justify-center items-center min-h-[50vh]">Loading...</div>;
    if (!province) return <div className="text-center text-red-500 mt-8">Province not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Province Header */}
            <div className="relative h-96 rounded-xl overflow-hidden mb-8 shadow-xl">
                {province.image ? (
                    <img src={province.image.url} alt={province.name} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-400">No image available</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end p-8">
                    <div className="text-white max-w-3xl">
                        <h1 className="text-5xl font-bold mb-4">{province.name}</h1>
                        <p className="text-lg opacity-90 leading-relaxed">{province.description}</p>
                    </div>
                </div>
            </div>

            {/* Places in Province */}
            <div className="mb-12">
                <h2 className="text-3xl font-bold mb-8 border-b pb-4">Places to Visit in {province.name}</h2>

                {places && places.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {places.map((place: Place) => (
                            <Link to={`/places/${place._id}`} key={place._id} className="block group">
                                <div className="bg-white shadow-lg rounded-xl overflow-hidden transition-transform duration-300 group-hover:-translate-y-1 h-full flex flex-col">
                                    <div className="relative h-48 overflow-hidden">
                                        {place.images?.[0] ? (
                                            <img
                                                src={place.images[0].url}
                                                alt={place.name}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                                <span className="text-gray-400">No image available</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-5 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                                {place.name}
                                            </h3>
                                            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full capitalize shrink-0 ml-2">
                                                {place.category}
                                            </span>
                                        </div>
                                        {place.description && (
                                            <p className="text-gray-600 text-sm line-clamp-3 mb-4 flex-1">
                                                {place.description}
                                            </p>
                                        )}
                                        <div className="flex items-center text-sm text-gray-500 mt-auto pt-4 border-t">
                                            <span className="flex items-center mr-4">
                                                ⭐ {place.rating} ({place.reviewsCount})
                                            </span>
                                            <span className="truncate">
                                                📍 {place.location.address}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <p className="text-gray-500 text-lg">No places found in this province yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
};
