import { Star } from 'lucide-react';

interface ReviewStatsProps {
    stats: {
        averageRating: number;
        totalReviews: number;
        distribution?: {
            1: number;
            2: number;
            3: number;
            4: number;
            5: number;
        };
        averageCommunication?: number;
        averageKnowledge?: number;
        averageProfessionalism?: number;
        averageFriendliness?: number;
    } | null;
}

export const ReviewStats = ({ stats }: ReviewStatsProps) => {
    if (!stats || stats.totalReviews === 0) {
        return (
            <div className="bg-gray-50 rounded-lg p-6 text-center">
                <p className="text-gray-600">No reviews yet</p>
            </div>
        );
    }

    const { averageRating, totalReviews, distribution } = stats;

    const getRatingPercentage = (rating: number) => {
        if (!distribution) return 0;
        return totalReviews > 0 ? (distribution[rating as keyof typeof distribution] / totalReviews) * 100 : 0;
    };

    return (
        <div className="bg-white rounded-lg border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Guest Reviews</h3>
            
            {/* Overall Rating */}
            <div className="flex items-center gap-4 mb-6">
                <div className="text-center">
                    <div className="text-4xl font-bold text-gray-900">{averageRating.toFixed(1)}</div>
                    <div className="flex gap-0.5 mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                                key={star}
                                className={`w-4 h-4 ${
                                    star <= Math.round(averageRating)
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-gray-300'
                                }`}
                            />
                        ))}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{totalReviews} reviews</p>
                </div>

                {/* Rating Distribution */}
                {distribution && (
                    <div className="flex-1 space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => (
                            <div key={rating} className="flex items-center gap-2">
                                <span className="text-sm text-gray-600 w-12">{rating} stars</span>
                                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-yellow-400 transition-all"
                                        style={{ width: `${getRatingPercentage(rating)}%` }}
                                    />
                                </div>
                                <span className="text-sm text-gray-600 w-8 text-right">
                                    {distribution[rating as keyof typeof distribution]}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Aspect Ratings */}
            {(stats.averageCommunication || stats.averageKnowledge || stats.averageProfessionalism || stats.averageFriendliness) && (
                <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Average Ratings by Aspect</h4>
                    <div className="grid grid-cols-2 gap-3">
                        {stats.averageCommunication && (
                            <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                                <span className="text-sm text-gray-700">Communication</span>
                                <span className="text-sm font-semibold text-gray-900">
                                    {stats.averageCommunication.toFixed(1)}
                                </span>
                            </div>
                        )}
                        {stats.averageKnowledge && (
                            <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                                <span className="text-sm text-gray-700">Knowledge</span>
                                <span className="text-sm font-semibold text-gray-900">
                                    {stats.averageKnowledge.toFixed(1)}
                                </span>
                            </div>
                        )}
                        {stats.averageProfessionalism && (
                            <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                                <span className="text-sm text-gray-700">Professionalism</span>
                                <span className="text-sm font-semibold text-gray-900">
                                    {stats.averageProfessionalism.toFixed(1)}
                                </span>
                            </div>
                        )}
                        {stats.averageFriendliness && (
                            <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded">
                                <span className="text-sm text-gray-700">Friendliness</span>
                                <span className="text-sm font-semibold text-gray-900">
                                    {stats.averageFriendliness.toFixed(1)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
