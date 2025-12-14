import { useState } from 'react';
import { X, Maximize2, Trash2, Loader2 } from 'lucide-react';
import type { GalleryImage } from '../../types';

interface GalleryDisplayProps {
    images: GalleryImage[];
    onDelete?: (imageId: string) => Promise<void>;
    editable?: boolean;
}

export const GalleryDisplay = ({ images, onDelete, editable = false }: GalleryDisplayProps) => {
    const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleDelete = async (imageId: string) => {
        if (!onDelete) return;
        
        const confirmed = window.confirm('Are you sure you want to delete this image?');
        if (!confirmed) return;

        setDeletingId(imageId);
        try {
            await onDelete(imageId);
        } catch (error) {
            console.error('Delete failed:', error);
        } finally {
            setDeletingId(null);
        }
    };

    if (!images || images.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <p className="text-gray-500">No gallery images yet</p>
            </div>
        );
    }

    return (
        <>
            {/* Gallery Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {images.map((image) => (
                    <div
                        key={image._id}
                        className="relative group aspect-square bg-gray-100 rounded-lg overflow-hidden"
                    >
                        <img
                            src={image.url}
                            alt="Gallery image"
                            className="w-full h-full object-cover cursor-pointer transition-transform group-hover:scale-105"
                            onClick={() => setSelectedImage(image)}
                        />
                        
                        {/* Overlay Controls */}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                            <button
                                onClick={() => setSelectedImage(image)}
                                className="p-2 bg-white rounded-full hover:bg-gray-100 transition-colors"
                                title="View full size"
                            >
                                <Maximize2 className="w-4 h-4 text-gray-700" />
                            </button>
                            
                            {editable && onDelete && (
                                <button
                                    onClick={() => handleDelete(image._id)}
                                    disabled={deletingId === image._id}
                                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors disabled:bg-gray-400"
                                    title="Delete image"
                                >
                                    {deletingId === image._id ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Trash2 className="w-4 h-4" />
                                    )}
                                </button>
                            )}
                        </div>

                        {/* Upload Date */}
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <p className="text-xs text-white">
                                {new Date(image.uploadedAt).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Lightbox Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center p-4"
                    onClick={() => setSelectedImage(null)}
                >
                    <div className="relative max-w-6xl max-h-full">
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute top-4 right-4 p-2 bg-white rounded-full hover:bg-gray-100 transition-colors z-10"
                            title="Close"
                        >
                            <X className="w-6 h-6 text-gray-700" />
                        </button>
                        
                        <img
                            src={selectedImage.url}
                            alt="Full size"
                            className="max-w-full max-h-[90vh] object-contain rounded-lg"
                            onClick={(e) => e.stopPropagation()}
                        />
                        
                        <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-4 py-2 rounded-lg">
                            <p className="text-sm">
                                Uploaded: {new Date(selectedImage.uploadedAt).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
