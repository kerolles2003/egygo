import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCreateTrip } from '../../hooks/queries/useTouristQueries';
import { useProvinces } from '../../hooks/queries/usePlaceQueries';
import type { CreateTripRequest } from '../../types';
import { parseServerValidationErrors } from '../../utils/errorUtils';
import { Calendar, Clock, MapPin, FileText, AlertCircle } from 'lucide-react';
import { useState } from 'react';

// Form interface extends request but uses durationHours for UI
interface CreateTripForm extends Omit<CreateTripRequest, 'totalDurationMinutes'> {
    durationHours: number;
    provinceId?: string;
}

export const CreateTripPage = () => {
    const { register, handleSubmit, setError, formState: { errors } } = useForm<CreateTripForm>();
    const createTrip = useCreateTrip();
    const navigate = useNavigate();
    const location = useLocation();
    const { data: provincesData } = useProvinces();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const createdFromPlaceId = location.state?.placeId;

    const onSubmit = async (data: CreateTripForm) => {
        setErrorMsg(null);
        try {
            const payload: CreateTripRequest = {
                startAt: new Date(data.startAt).toISOString(),
                meetingAddress: data.meetingAddress,
                meetingPoint: {
                    type: 'Point',
                    coordinates: [31.2357, 30.0444] // Default to Cairo center if no map picker yet
                },
                totalDurationMinutes: Number(data.durationHours) * 60,
                notes: data.notes,
                provinceId: data.provinceId,
                createdFromPlaceId: createdFromPlaceId
            };

            const response = await createTrip.mutateAsync(payload);

            // Navigate to guide selection page
            if (response.trip && response.trip._id) {
                navigate(`/trips/${response.trip._id}/guides`);
            } else {
                navigate('/trips');
            }
        } catch (error: any) {
            console.error('Failed to create trip:', error);

            const validationErrors = parseServerValidationErrors(error);

            let hasGeneralError = false;
            const generalErrorMessages: string[] = [];

            validationErrors.forEach(err => {
                if (err.field) {
                    // Map backend fields to form fields if necessary
                    const fieldName = err.field === 'totalDurationMinutes' ? 'durationHours' : err.field;
                    setError(fieldName as any, {
                        type: 'server',
                        message: err.message
                    });
                } else {
                    hasGeneralError = true;
                    generalErrorMessages.push(err.message);
                }
            });

            if (hasGeneralError || validationErrors.length === 0) {
                setErrorMsg(generalErrorMessages.join(', ') || 'Failed to create trip. Please check your inputs.');
            } else if (validationErrors.length > 0 && !hasGeneralError) {
                setErrorMsg('Please fix the errors in the form.');
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-gray-900">Plan Your Custom Trip</h1>
                    <p className="mt-2 text-gray-600">Tell us your preferences and we'll help you organize it.</p>
                </div>

                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="bg-amber-500 h-2 w-full"></div>
                    <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">

                        {errorMsg && (
                            <div className="p-4 bg-red-50 border border-red-100 rounded-lg flex items-start text-red-700">
                                <AlertCircle className="w-5 h-5 mr-3 mt-0.5 shrink-0" />
                                <span>{errorMsg}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                    <Calendar className="w-4 h-4 mr-2 text-amber-500" />
                                    Start Date & Time
                                </label>
                                <input
                                    type="datetime-local"
                                    {...register('startAt', { required: 'Start date is required' })}
                                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 py-3 px-4 border transition-colors"
                                />
                                {errors.startAt && <p className="mt-1 text-sm text-red-600">{errors.startAt.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                    <Clock className="w-4 h-4 mr-2 text-amber-500" />
                                    Duration (Hours)
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    {...register('durationHours', { required: 'Duration is required', min: 1 })}
                                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 py-3 px-4 border transition-colors"
                                    placeholder="e.g. 4"
                                />
                                {errors.durationHours && <p className="mt-1 text-sm text-red-600">{errors.durationHours.message}</p>}
                            </div>
                        </div>

                        {!createdFromPlaceId && (
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                    <MapPin className="w-4 h-4 mr-2 text-amber-500" />
                                    Select Province
                                </label>
                                <select
                                    {...register('provinceId', { required: 'Province is required' })}
                                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 py-3 px-4 border transition-colors"
                                >
                                    <option value="">-- Select a Province --</option>
                                    {provincesData?.data?.map((province: any) => (
                                        <option key={province._id} value={province._id}>
                                            {province.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.provinceId && <p className="mt-1 text-sm text-red-600">{errors.provinceId.message}</p>}
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <MapPin className="w-4 h-4 mr-2 text-amber-500" />
                                <span className="flex-1">Meeting Point Address</span>
                            </label>
                            <input
                                type="text"
                                {...register('meetingAddress', { required: 'Meeting address is required' })}
                                className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 py-3 px-4 border transition-colors"
                                placeholder="e.g. Tahrir Square, Cairo"
                            />
                            {errors.meetingAddress && <p className="mt-1 text-sm text-red-600">{errors.meetingAddress.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                <FileText className="w-4 h-4 mr-2 text-amber-500" />
                                Additional Notes / Preferences
                            </label>
                            <textarea
                                {...register('notes')}
                                rows={4}
                                className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-amber-500 focus:ring-amber-500 py-3 px-4 border transition-colors"
                                placeholder="Tell us more about what you want to see or do..."
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={createTrip.isPending}
                                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-xl shadow-lg text-lg font-bold text-white bg-amber-500 hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition-all transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {createTrip.isPending ? (
                                    <span className="flex items-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Creating Trip...
                                    </span>
                                ) : (
                                    'Find Guides'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};
