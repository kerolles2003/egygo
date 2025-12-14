import { useState } from 'react';
import { Star, Send } from 'lucide-react';

interface ReviewFormProps {
    onSubmit: (data: ReviewFormData) => Promise<void>;
    onCancel?: () => void;
}

export interface ReviewFormData {
    rating: number;
    comment: string;
    aspects: {
        communication: number;
        knowledge: number;
        professionalism: number;
        friendliness: number;
    };
}

export const ReviewForm = ({ onSubmit, onCancel }: ReviewFormProps) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [aspects, setAspects] = useState({
        communication: 0,
        knowledge: 0,
        professionalism: 0,
        friendliness: 0,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (rating === 0) {
            alert('Please select a rating');
            return;
        }

        setIsSubmitting(true);
        try {
            await onSubmit({ rating, comment, aspects });
            // Reset form
            setRating(0);
            setComment('');
            setAspects({
                communication: 0,
                knowledge: 0,
                professionalism: 0,
                friendliness: 0,
            });
        } catch (error) {
            console.error('Failed to submit review:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const StarRating = ({ 
        value, 
        onChange, 
        label 
    }: { 
        value: number; 
        onChange: (val: number) => void; 
        label: string;
    }) => (
        <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700 w-32">{label}</span>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onChange(star)}
                        className="focus:outline-none"
                    >
                        <Star
                            className={`w-5 h-5 transition-colors ${
                                star <= value
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                            }`}
                        />
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg border">
            {/* Overall Rating */}
            <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">
                    Overall Rating *
                </label>
                <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="focus:outline-none"
                        >
                            <Star
                                className={`w-8 h-8 transition-colors ${
                                    star <= (hoverRating || rating)
                                        ? 'fill-yellow-400 text-yellow-400'
                                        : 'text-gray-300'
                                }`}
                            />
                        </button>
                    ))}
                    <span className="ml-2 text-gray-600">
                        {rating > 0 ? `${rating} / 5` : 'Select rating'}
                    </span>
                </div>
            </div>

            {/* Comment */}
            <div>
                <label htmlFor="comment" className="block text-sm font-medium text-gray-900 mb-2">
                    Your Review
                </label>
                <textarea
                    id="comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with this guide..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    maxLength={1000}
                />
                <p className="mt-1 text-xs text-gray-500">{comment.length} / 1000</p>
            </div>

            {/* Aspect Ratings */}
            <div>
                <label className="block text-sm font-medium text-gray-900 mb-3">
                    Rate Specific Aspects (Optional)
                </label>
                <div className="space-y-3">
                    <StarRating
                        label="Communication"
                        value={aspects.communication}
                        onChange={(val) => setAspects({ ...aspects, communication: val })}
                    />
                    <StarRating
                        label="Knowledge"
                        value={aspects.knowledge}
                        onChange={(val) => setAspects({ ...aspects, knowledge: val })}
                    />
                    <StarRating
                        label="Professionalism"
                        value={aspects.professionalism}
                        onChange={(val) => setAspects({ ...aspects, professionalism: val })}
                    />
                    <StarRating
                        label="Friendliness"
                        value={aspects.friendliness}
                        onChange={(val) => setAspects({ ...aspects, friendliness: val })}
                    />
                </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                        disabled={isSubmitting}
                    >
                        Cancel
                    </button>
                )}
                <button
                    type="submit"
                    disabled={rating === 0 || isSubmitting}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                    <Send className="w-4 h-4" />
                    {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
            </div>
        </form>
    );
};
