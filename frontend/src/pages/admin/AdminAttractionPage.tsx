import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCreateAttraction, useUpdateAttraction, useDeleteAttraction } from '../../hooks/queries/useAdminQueries';
import { useAttractions } from '../../hooks/queries/useAttractionQueries';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Trash2, Edit2, Plus, X } from 'lucide-react';

export const AdminAttractionPage = () => {
    const { register, handleSubmit, reset, setValue } = useForm();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);

    const { data: attractions, isLoading } = useAttractions();
    const createAttraction = useCreateAttraction();
    const updateAttraction = useUpdateAttraction();
    const deleteAttraction = useDeleteAttraction();

    const onSubmit = async (data: any) => {
        try {
            const payload = {
                ...data,
                location: {
                    address: data.address,
                    coordinates: [parseFloat(data.lng), parseFloat(data.lat)]
                }
            };

            if (editingId) {
                await updateAttraction.mutateAsync({ id: editingId, data: payload });
            } else {
                await createAttraction.mutateAsync(payload);
            }

            reset();
            setEditingId(null);
            setIsFormOpen(false);
        } catch (error) {
            console.error('Failed to save attraction', error);
        }
    };

    const handleEdit = (attraction: any) => {
        setEditingId(attraction._id);
        setValue('name', attraction.name);
        setValue('category', attraction.category);
        setValue('address', attraction.location?.address);
        setValue('lat', attraction.location?.coordinates?.[1]);
        setValue('lng', attraction.location?.coordinates?.[0]);
        setIsFormOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this attraction?')) {
            await deleteAttraction.mutateAsync(id);
        }
    };

    return (
        <div className="max-w-6xl mx-auto py-8 px-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Manage Attractions</h1>
                <Button onClick={() => {
                    setEditingId(null);
                    reset();
                    setIsFormOpen(true);
                }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Attraction
                </Button>
            </div>

            {isFormOpen && (
                <Card className="mb-8" title={editingId ? 'Edit Attraction' : 'Create New Attraction'}>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Name" {...register('name', { required: true })} />
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <select {...register('category', { required: true })} className="w-full border rounded-md p-2">
                                    <option value="historical">Historical</option>
                                    <option value="museum">Museum</option>
                                    <option value="religious">Religious</option>
                                    <option value="natural">Natural</option>
                                    <option value="entertainment">Entertainment</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <Input label="Address" {...register('address', { required: true })} />
                            <div className="grid grid-cols-2 gap-4">
                                <Input label="Latitude" type="number" step="any" {...register('lat', { required: true })} />
                                <Input label="Longitude" type="number" step="any" {...register('lng', { required: true })} />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <Button variant="ghost" type="button" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                            <Button type="submit" isLoading={createAttraction.isPending || updateAttraction.isPending}>
                                {editingId ? 'Update' : 'Create'}
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            {isLoading ? (
                <div>Loading attractions...</div>
            ) : (
                <div className="bg-white shadow overflow-hidden sm:rounded-md">
                    <ul className="divide-y divide-gray-200">
                        {attractions?.data?.map((attraction: any) => (
                            <li key={attraction._id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                                <div>
                                    <h3 className="text-lg font-medium text-gray-900">{attraction.name}</h3>
                                    <p className="text-sm text-gray-500">{attraction.category} • {attraction.location?.address}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleEdit(attraction)}
                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-full"
                                    >
                                        <Edit2 className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(attraction._id)}
                                        className="p-2 text-red-600 hover:bg-red-50 rounded-full"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </li>
                        ))}
                        {attractions?.data?.length === 0 && (
                            <li className="px-6 py-4 text-center text-gray-500">No attractions found.</li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};
