
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { guideService } from '../../api/services/guideService';

export const GuideApplyPage = () => {
    const { register, handleSubmit } = useForm();
    const navigate = useNavigate();

    const onSubmit = async (data: any) => {
        const formData = new FormData();
        formData.append('pricePerHour', data.pricePerHour);
        formData.append('bio', data.bio);
        // Handle array of languages
        const languages = data.languages.split(',').map((l: string) => l.trim());
        languages.forEach((lang: string) => formData.append('languages[]', lang));

        if (data.idDocument[0]) formData.append('idDocument', data.idDocument[0]);
        if (data.tourismCard[0]) formData.append('tourismCard', data.tourismCard[0]);
        if (data.englishCertificate[0]) formData.append('englishCertificate', data.englishCertificate[0]);

        try {
            await guideService.applyAsGuide(formData);
            navigate('/guide/dashboard');
        } catch (error) {
            alert('Application failed');
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-8 px-4">
            <h1 className="text-2xl font-bold mb-6">Apply to be a Guide</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white p-6 rounded-lg shadow">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Languages (comma separated)</label>
                    <input {...register('languages', { required: true })} className="mt-1 block w-full border p-2 rounded" placeholder="English, Arabic, French" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Price Per Hour ($)</label>
                    <input type="number" {...register('pricePerHour', { required: true })} className="mt-1 block w-full border p-2 rounded" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Bio</label>
                    <textarea {...register('bio', { required: true })} className="mt-1 block w-full border p-2 rounded" rows={4} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">ID Document</label>
                    <input type="file" {...register('idDocument', { required: true })} className="mt-1 block w-full" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">Tourism Card (if licensed)</label>
                    <input type="file" {...register('tourismCard')} className="mt-1 block w-full" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700">English Certificate</label>
                    <input type="file" {...register('englishCertificate')} className="mt-1 block w-full" />
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-2 px-4 rounded hover:bg-indigo-700">
                    Submit Application
                </button>
            </form>
        </div>
    );
};
