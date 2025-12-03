import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type { Attraction } from '../types';

export const AttractionListPage = () => {
    const { data, isLoading, error } = useQuery({
        queryKey: ['attractions'],
        queryFn: async () => {
            const response = await apiClient.get<{ success: boolean; data: Attraction[] }>('/attractions');
            return response.data.data;
        },
    });

    if (isLoading) return <div>Loading...</div>;
    if (error) return <div>Error loading attractions</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Attractions</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data?.map((attraction) => (
                    <div key={attraction._id} className="bg-white shadow rounded-lg overflow-hidden">
                        {attraction.images?.[0] && (
                            <img src={attraction.images[0].url} alt={attraction.name} className="h-48 w-full object-cover" />
                        )}
                        <div className="p-4">
                            <h3 className="text-lg font-medium text-gray-900">{attraction.name}</h3>
                            <p className="mt-1 text-sm text-gray-500">{attraction.location.city}</p>
                            <p className="mt-2 text-sm text-gray-600 line-clamp-3">{attraction.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
