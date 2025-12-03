import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAdminGuideDetails, useVerifyGuideDocument } from '../../hooks/queries/useAdminQueries';
import { adminService } from '../../api/services/adminService';
import { useQuery } from '@tanstack/react-query';

export const AdminGuideDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { data: guide, isLoading } = useAdminGuideDetails(id!);
    const { data: documents } = useQuery({
        queryKey: ['admin', 'guides', id, 'documents'],
        queryFn: () => adminService.getGuideDocuments(id!),
        enabled: !!id
    });

    const verifyDocument = useVerifyGuideDocument();
    const [note, setNote] = useState('');

    if (isLoading) return <div>Loading...</div>;
    if (!guide?.data) return <div>Guide not found</div>;

    const handleVerify = async (docId: string, status: 'approved' | 'rejected') => {
        await verifyDocument.mutateAsync({
            guideId: id!,
            data: { documentId: docId, status, note }
        });
        setNote('');
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <h1 className="text-2xl font-bold mb-6">Guide: {guide.data.user.name}</h1>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Details</h3>
                </div>
                <div className="border-t border-gray-200 px-4 py-5">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">Email</dt>
                            <dd className="mt-1 text-sm text-gray-900">{guide.data.user.email}</dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">Bio</dt>
                            <dd className="mt-1 text-sm text-gray-900">{guide.data.bio}</dd>
                        </div>
                    </dl>
                </div>
            </div>

            <h2 className="text-xl font-bold mb-4">Documents</h2>
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200">
                    {documents?.data?.map((doc) => (
                        <li key={doc._id} className="px-4 py-4">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{doc.type}</p>
                                    <p className={`text-sm ${doc.status === 'approved' ? 'text-green-600' : doc.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'}`}>
                                        {doc.status}
                                    </p>
                                </div>
                                <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-900">View</a>
                            </div>

                            {doc.status === 'pending' && (
                                <div className="mt-2 flex gap-2 items-center">
                                    <input
                                        type="text"
                                        placeholder="Note (optional)"
                                        value={note}
                                        onChange={(e) => setNote(e.target.value)}
                                        className="border p-1 rounded text-sm flex-1"
                                    />
                                    <button
                                        onClick={() => handleVerify(doc._id, 'approved')}
                                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleVerify(doc._id, 'rejected')}
                                        className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                                    >
                                        Reject
                                    </button>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};
