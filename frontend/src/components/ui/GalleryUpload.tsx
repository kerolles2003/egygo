import { useState, useRef } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';

interface GalleryUploadProps {
    onUpload: (files: File[]) => Promise<void>;
    maxImages?: number;
    disabled?: boolean;
}

export const GalleryUpload = ({ onUpload, maxImages = 10, disabled = false }: GalleryUploadProps) => {
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        
        if (files.length + selectedFiles.length > maxImages) {
            alert(`You can only upload up to ${maxImages} images at once`);
            return;
        }

        // Create previews
        const newPreviews = files.map(file => URL.createObjectURL(file));
        
        setSelectedFiles(prev => [...prev, ...files]);
        setPreviews(prev => [...prev, ...newPreviews]);
    };

    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
        setPreviews(prev => {
            const newPreviews = prev.filter((_, i) => i !== index);
            // Revoke URL to prevent memory leak
            URL.revokeObjectURL(prev[index]);
            return newPreviews;
        });
    };

    const handleUpload = async () => {
        if (selectedFiles.length === 0) return;

        setIsUploading(true);
        try {
            await onUpload(selectedFiles);
            
            // Clean up
            previews.forEach(url => URL.revokeObjectURL(url));
            setSelectedFiles([]);
            setPreviews([]);
            
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (error) {
            console.error('Upload failed:', error);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* File Input */}
            <div className="flex items-center gap-4">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    multiple
                    onChange={handleFileSelect}
                    disabled={disabled || isUploading}
                    className="hidden"
                    id="gallery-upload"
                />
                <label
                    htmlFor="gallery-upload"
                    className={`flex items-center gap-2 px-4 py-2 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                        disabled || isUploading
                            ? 'bg-gray-100 border-gray-300 cursor-not-allowed'
                            : 'border-blue-300 hover:border-blue-500 hover:bg-blue-50'
                    }`}
                >
                    <Upload className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">
                        Select Images ({selectedFiles.length}/{maxImages})
                    </span>
                </label>

                {selectedFiles.length > 0 && (
                    <button
                        onClick={handleUpload}
                        disabled={isUploading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {isUploading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <Upload className="w-4 h-4" />
                                Upload {selectedFiles.length} {selectedFiles.length === 1 ? 'Image' : 'Images'}
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Preview Grid */}
            {previews.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {previews.map((preview, index) => (
                        <div key={index} className="relative group aspect-square">
                            <img
                                src={preview}
                                alt={`Preview ${index + 1}`}
                                className="w-full h-full object-cover rounded-lg"
                            />
                            <button
                                onClick={() => removeFile(index)}
                                disabled={isUploading}
                                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 disabled:opacity-50"
                                title="Remove image"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Help Text */}
            <p className="text-xs text-gray-500">
                Accepted formats: JPG, JPEG, PNG. Max {maxImages} images per upload.
            </p>
        </div>
    );
};
