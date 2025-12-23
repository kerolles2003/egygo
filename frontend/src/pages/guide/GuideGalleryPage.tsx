import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Image as ImageIcon, ArrowLeft, AlertCircle } from 'lucide-react';
import { guideService } from '../../api/services/guideService';
import { GalleryUpload } from '../../components/ui/GalleryUpload';
import { GalleryDisplay } from '../../components/ui/GalleryDisplay';
import type { Guide } from '../../types';

export const GuideGalleryPage = () => {
    const navigate = useNavigate();
    const [guide, setGuide] = useState<Guide | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    useEffect(() => {
        fetchGuideProfile();
    }, []);

    const fetchGuideProfile = async () => {
        try {
            setLoading(true);
            const response = await guideService.getProfile();
            setGuide(response.data);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Failed to load guide profile');
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (files: File[]) => {
        try {
            const formData = new FormData();
            files.forEach((file) => {
                formData.append('gallery', file);
            });

            const response = await guideService.uploadGalleryImages(formData);
            setGuide(response.data);
            setSuccessMessage(`${files.length} image(s) uploaded successfully!`);
            
            // Clear success message after 3 seconds
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Failed to upload images');
            setTimeout(() => setError(null), 5001);
            throw err; // Re-throw to let the upload component handle it
        }
    };

    const handleDelete = async (imageId: string) => {
        try {
            const response = await guideService.deleteGalleryImage(imageId);
            setGuide(response.data);
            setSuccessMessage('Image deleted successfully!');
            setTimeout(() => setSuccessMessage(null), 3000);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Failed to delete image');
            setTimeout(() => setError(null), 5001);
            throw err;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading gallery...</p>
                </div>
            </div>
        );
    }

    if (!guide) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Guide Profile Not Found</h2>
                    <p className="text-gray-600 mb-4">Please complete your guide application first.</p>
                    <button
                        onClick={() => navigate('/guide/apply')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Apply as Guide
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/guide/dashboard')}
                        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        Back to Dashboard
                    </button>
                    
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <ImageIcon className="w-8 h-8 text-blue-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Gallery Management</h1>
                            <p className="text-gray-600">Upload and manage your showcase images</p>
                        </div>
                    </div>
                </div>

                {/* Messages */}
                {successMessage && (
                    <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-green-800">{successMessage}</p>
                    </div>
                )}

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-800">{error}</p>
                    </div>
                )}

                {/* Upload Section */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload New Images</h2>
                    <GalleryUpload onUpload={handleUpload} maxImages={10} />
                </div>

                {/* Gallery Section */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-semibold text-gray-900">
                            Your Gallery ({guide.gallery?.length || 0} images)
                        </h2>
                    </div>
                    <GalleryDisplay
                        images={guide.gallery || []}
                        onDelete={handleDelete}
                        editable={true}
                    />
                </div>

                {/* Info Card */}
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-medium text-blue-900 mb-2">Gallery Tips</h3>
                    <ul className="text-sm text-blue-800 space-y-1">
                        <li>• Upload high-quality images that showcase your expertise and services</li>
                        <li>• Include photos of you with tourists, at popular sites, or during tours</li>
                        <li>• Images help build trust with potential clients</li>
                        <li>• You can upload up to 10 images at once</li>
                        <li>• Accepted formats: JPG, JPEG, PNG</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};
