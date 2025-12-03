import { useProvinces } from '../hooks/queries/usePlaceQueries';
import type { Province } from '../types';
import { Link } from 'react-router-dom';

const ProvinceListPage = () => {
    const { data, isLoading, error } = useProvinces();
    const provinces = data?.data;

    if (isLoading) return <div className="flex justify-center items-center min-h-[50vh]">Loading...</div>;
    if (error) return <div className="text-red-500 text-center">Error loading provinces</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Explore Provinces</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {provinces?.map((province: Province) => (
                    <Link to={`/provinces/${province.slug}`} key={province._id} className="block group">
                        <div className="bg-white shadow-lg rounded-xl overflow-hidden transition-transform duration-300 group-hover:-translate-y-1">
                            <div className="relative h-48 overflow-hidden">
                                {province.image ? (
                                    <img
                                        src={province.image.url}
                                        alt={province.name}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                        <span className="text-gray-400">No image available</span>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                            </div>
                            <div className="p-5">
                                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                                    {province.name}
                                </h3>
                                {province.description && (
                                    <p className="text-gray-600 text-sm line-clamp-2">
                                        {province.description}
                                    </p>
                                )}
                            </div>
                        </div>
                    </Link>
                ))}
            </div>

            {provinces?.length === 0 && (
                <div className="text-center text-gray-500 mt-8">
                    No provinces found.
                </div>
            )}
        </div>
    );
};

export default ProvinceListPage;
