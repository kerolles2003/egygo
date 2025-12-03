import { useState } from 'react';
import { useAuth } from '../../features/auth/AuthContext';
import { useTouristProfile, useUpdateTouristProfile } from '../../hooks/queries/useTouristQueries';
import { useGuideProfile, useCreateOrUpdateProfile } from '../../hooks/queries/useGuideQueries';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

export const ProfilePage = () => {
    const { user } = useAuth();
    const isTourist = user?.role === 'tourist';
    const [isEditing, setIsEditing] = useState(false);

    const { data: touristProfile, isLoading: loadingTourist } = useTouristProfile();
    const { data: guideProfile, isLoading: loadingGuide } = useGuideProfile();

    const updateTourist = useUpdateTouristProfile();
    const updateGuide = useCreateOrUpdateProfile();

    const profile = isTourist ? touristProfile?.data : guideProfile?.data;
    const isLoading = isTourist ? loadingTourist : loadingGuide;

    const [formData, setFormData] = useState({
        bio: '',
        pricePerHour: 0,
        preferences: [] as string[],
    });

    // Initialize form data when profile loads
    if (profile && !isEditing && formData.bio === '' && formData.preferences.length === 0) {
        if (isTourist) {
            const tourist = profile as any; // Cast to avoid union type issues for now, or use proper type guard
            if (tourist.preferences?.length && formData.preferences.length === 0) {
                setFormData(prev => ({ ...prev, preferences: tourist.preferences || [] }));
            }
        } else {
            const guide = profile as any;
            if (guide.bio && formData.bio === '') {
                setFormData(prev => ({
                    ...prev,
                    bio: guide.bio || '',
                    pricePerHour: guide.pricePerHour || 0
                }));
            }
        }
    }

    const handleSave = async () => {
        try {
            if (isTourist) {
                const data = new FormData();
                formData.preferences.forEach((pref) => {
                    data.append('preferences', pref);
                });
                await updateTourist.mutateAsync(data);
            } else {
                await updateGuide.mutateAsync({
                    bio: formData.bio,
                    pricePerHour: Number(formData.pricePerHour)
                });
            }
            setIsEditing(false);
        } catch (error) {
            console.error('Failed to update profile', error);
        }
    };

    if (isLoading) return <div className="p-8 text-center">Loading profile...</div>;

    return (
        <div className="max-w-3xl mx-auto py-8 px-4">
            <Card title="My Profile">
                <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Full Name</label>
                            <div className="mt-1 text-lg font-medium text-gray-900">{user?.name}</div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Email</label>
                            <div className="mt-1 text-lg font-medium text-gray-900">{user?.email}</div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500">Role</label>
                            <div className="mt-1 text-lg font-medium text-gray-900 capitalize">{user?.role}</div>
                        </div>
                    </div>

                    <div className="border-t pt-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900">Additional Details</h3>
                            {!isEditing && (
                                <Button variant="secondary" onClick={() => setIsEditing(true)}>
                                    Edit Profile
                                </Button>
                            )}
                        </div>

                        {isEditing ? (
                            <div className="space-y-4">
                                {!isTourist && (
                                    <>
                                        <Input
                                            label="Bio"
                                            value={formData.bio}
                                            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                            placeholder="Tell us about yourself..."
                                        />
                                        <Input
                                            label="Price Per Hour ($)"
                                            type="number"
                                            value={formData.pricePerHour}
                                            onChange={(e) => setFormData({ ...formData, pricePerHour: Number(e.target.value) })}
                                        />
                                    </>
                                )}
                                {isTourist && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Preferences (comma separated)</label>
                                        <input
                                            className="w-full border rounded-md p-2"
                                            value={formData.preferences.join(', ')}
                                            onChange={(e) => setFormData({ ...formData, preferences: e.target.value.split(',').map(s => s.trim()) })}
                                        />
                                    </div>
                                )}
                                <div className="flex gap-3 justify-end">
                                    <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                                    <Button
                                        onClick={handleSave}
                                        isLoading={updateTourist.isPending || updateGuide.isPending}
                                    >
                                        Save Changes
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                                {!isTourist ? (
                                    <>
                                        <div className="sm:col-span-2">
                                            <dt className="text-sm font-medium text-gray-500">Bio</dt>
                                            <dd className="mt-1 text-sm text-gray-900">{profile?.bio || 'No bio added yet.'}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-medium text-gray-500">Price per Hour</dt>
                                            <dd className="mt-1 text-sm text-gray-900">${profile?.pricePerHour || 0}</dd>
                                        </div>
                                        <div>
                                            <dt className="text-sm font-medium text-gray-500">Rating</dt>
                                            <dd className="mt-1 text-sm text-gray-900">{profile?.rating || 'N/A'} ⭐</dd>
                                        </div>
                                    </>
                                ) : (
                                    <div className="sm:col-span-2">
                                        <dt className="text-sm font-medium text-gray-500">Preferences</dt>
                                        <dd className="mt-1 text-sm text-gray-900">
                                            {profile?.preferences?.length ? profile.preferences.join(', ') : 'No preferences set.'}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        )}
                    </div>
                </div>
            </Card>
        </div>
    );
};
