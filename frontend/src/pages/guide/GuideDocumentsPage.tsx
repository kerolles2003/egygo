import React, { useState } from 'react';
import { useGuideDocuments, useUploadDocument } from '../../hooks/queries/useGuideQueries';
import { guideService } from '../../api/services/guideService';
import { useQueryClient } from '@tanstack/react-query';

export const GuideDocumentsPage = () => {
    const { data: documents, isLoading } = useGuideDocuments();
    const uploadDocument = useUploadDocument();
    const queryClient = useQueryClient();
    const [file, setFile] = useState<File | null>(null);

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) return;

        const formData = new FormData();
        formData.append('document', file);

        try {
            await uploadDocument.mutateAsync(formData);
            setFile(null);
        } catch (error) {
            alert('Upload failed');
        }
    };

    const handleDelete = async (id: string) => {
        if (confirm('Delete this document?')) {
            await guideService.deleteDocument(id);
            queryClient.invalidateQueries({ queryKey: ['guide', 'documents'] });
        }
    };

    if (isLoading) return <div>Loading documents...</div>;

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <h1 className="text-2xl font-bold mb-6">My Documents</h1>

            <div className="mb-8 bg-white p-6 rounded-lg shadow">
                <h2 className="text-lg font-medium mb-4">Upload New Document</h2>
                <form onSubmit={handleUpload} className="flex gap-4">
                    <input
                        type="file"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="flex-1"
                    />
                    <button
                        type="submit"
                        disabled={!file}
                        className="bg-indigo-600 text-white px-4 py-2 rounded disabled:bg-gray-300"
                    >
                        Upload
                    </button>
                </form>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {documents?.data?.map((doc) => (
                        <li key={doc._id} className="px-4 py-4 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-900">{doc.type}</p>
                                <p className="text-sm text-gray-500">Status: {doc.status}</p>
                                {doc.note && <p className="text-xs text-red-500">Note: {doc.note}</p>}
                            </div>
                            <div className="flex gap-4">
                                <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900">View</a>
                                <button onClick={() => handleDelete(doc._id)} className="text-red-600 hover:text-red-900">Delete</button>
                            </div>
                        </li>
                    ))}
                    {documents?.data?.length === 0 && <li className="px-4 py-4 text-gray-500">No documents uploaded</li>}
                </ul>
            </div>
        </div>
    );
};
