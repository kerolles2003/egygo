import { Star, ThumbsUp, MessageCircle } from 'lucide-react';
import type { Review } from '../../types';

interface ReviewListProps {
    reviews: Review[];
    onMarkHelpful?: (reviewId: string) => void;
    onRespond?: (reviewId: string) => void;
    showRespondButton?: boolean;
}

export const ReviewList = ({ 
    reviews, 
    onMarkHelpful, 
    onRespond,
    showRespondButton = false 
}: ReviewListProps) => {
    if (!reviews || reviews.length === 0) {
        return (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
                <Star className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No reviews yet</p>
                <p className="text-sm text-gray-500 mt-1">Be the first to leave a review!</p>
            </div>
        );
    }

    const StarRating = ({ rating }: { rating: number }) => (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    className={`w-4 h-4 ${
                        star <= rating
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                    }`}
                />
            ))}
        </div>
    );

    const AspectRatings = ({ aspects }: { aspects?: { [key: string]: number | undefined } }) => {
        if (!aspects) return null;

        const aspectLabels: Record<string, string> = {
            communication: 'Communication',
            knowledge: 'Knowledge',
            professionalism: 'Professionalism',
            friendliness: 'Friendliness',
        };

        const hasAnyAspect = Object.values(aspects).some((val) => val != null && val > 0);
        if (!hasAnyAspect) return null;

        return (
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {Object.entries(aspects).map(([key, value]) => {
                    if (!value || value === 0) return null;
                    return (
                        <div key={key} className="flex items-center justify-between bg-gray-50 px-2 py-1 rounded">
                            <span className="text-gray-600">{aspectLabels[key]}</span>
                            <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                        key={star}
                                        className={`w-3 h-3 ${
                                            star <= (value as number)
                                                ? 'fill-yellow-400 text-yellow-400'
                                                : 'text-gray-300'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="space-y-4">
            {reviews.map((review) => (
                <div key={review._id} className="bg-white border rounded-lg p-6">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                            <img
                                src={review.tourist.avatar?.url || 'https://placehold.co/40x40?text=User'}
                                alt={review.tourist.name}
                                className="w-10 h-10 rounded-full object-cover"
                            />
                            <div>
                                <h4 className="font-semibold text-gray-900">{review.tourist.name}</h4>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <StarRating rating={review.rating} />
                                    <span className="text-xs text-gray-500">
                                        {new Date(review.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                        {review.isVerified && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                                Verified
                            </span>
                        )}
                    </div>

                    {/* Comment */}
                    {review.comment && (
                        <p className="text-gray-700 leading-relaxed mb-3">{review.comment}</p>
                    )}

                    {/* Aspect Ratings */}
                    <AspectRatings aspects={review.aspects as { [key: string]: number | undefined }} />

                    {/* Guide Response */}
                    {review.response?.text && (
                        <div className="mt-4 bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                            <div className="flex items-center gap-2 mb-2">
                                <MessageCircle className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-semibold text-blue-900">Guide's Response</span>
                                <span className="text-xs text-blue-600">
                                    {new Date(review.response.respondedAt).toLocaleDateString()}
                                </span>
                            </div>
                            <p className="text-sm text-blue-900">{review.response.text}</p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-4 mt-4 pt-4 border-t">
                        {onMarkHelpful && (
                            <button
                                onClick={() => onMarkHelpful(review._id)}
                                className="flex items-center gap-1 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                            >
                                <ThumbsUp className="w-4 h-4" />
                                <span>Helpful ({review.helpfulCount})</span>
                            </button>
                        )}
                        {showRespondButton && onRespond && !review.response?.text && (
                            <button
                                onClick={() => onRespond(review._id)}
                                className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 transition-colors"
                            >
                                <MessageCircle className="w-4 h-4" />
                                <span>Respond</span>
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};
