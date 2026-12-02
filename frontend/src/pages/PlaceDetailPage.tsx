import { useParams, Link } from 'react-router-dom';
import { usePlace } from '../hooks/queries/usePlaceQueries';
import { useState } from 'react';
import { imageUrl } from '../utils/imageUtils';

export const PlaceDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { data, isLoading, error } = usePlace(id || '');
    const place = data?.data;
    const [selectedImage, setSelectedImage] = useState(0);
    const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'details'>('overview');

    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-[50vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }
    
    if (error || !place) {
        return (
            <div className="container mx-auto px-4 py-8">
                <div className="text-center text-red-500">
                    <h2 className="text-2xl font-bold mb-4">Place Not Found</h2>
                    <Link to="/places" className="text-blue-600 hover:underline">
                        ← Back to Places
                    </Link>
                </div>
            </div>
        );
    }

    const images = Array.isArray(place.images) ? place.images : [];
    const hasMultipleImages = images.length > 1;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Breadcrumb */}
            <div className="bg-white border-b">
                <div className="container mx-auto px-4 py-3">
                    <nav className="flex items-center gap-2 text-sm">
                        <Link to="/" className="text-gray-600 hover:text-gray-900">Home</Link>
                        <span className="text-gray-400">/</span>
                        <Link to="/places" className="text-gray-600 hover:text-gray-900">Places</Link>
                        <span className="text-gray-400">/</span>
                        <span className="text-gray-900 font-medium truncate">{place.name}</span>
                    </nav>
                </div>
            </div>

            <div className="container mx-auto px-4 py-6">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-4xl font-bold mb-3">{place.name}</h1>
                    <div className="flex flex-wrap items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                            <span className="text-2xl">⭐</span>
                            <span className="font-bold text-lg">{place.rating || 'N/A'}</span>
                            <span className="text-gray-600">({place.viewsCount || 0} views)</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium capitalize">
                            {place.type}
                        </span>
                        <span className="text-gray-400">•</span>
                        <div className="flex items-center gap-1 text-gray-700">
                            <span>📍</span>
                            <span>{place.address || 'Location not specified'}</span>
                        </div>
                    </div>
                </div>

                {/* Photo Gallery */}
                <div className="grid grid-cols-4 gap-2 mb-6 h-[400px]">
                    <div className="col-span-2 row-span-2 relative group cursor-pointer rounded-lg overflow-hidden">
                        <img 
                            src={imageUrl(images[selectedImage]) || imageUrl(images[0])} 
                            alt={place.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    </div>
                    {hasMultipleImages && images.slice(1, 5).map((img, idx) => (
                        <div 
                            key={idx}
                            onClick={() => setSelectedImage(idx + 1)}
                            className="relative group cursor-pointer rounded-lg overflow-hidden"
                        >
                            <img 
                                src={imageUrl(img)} 
                                alt={`${place.name} ${idx + 2}`}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                        </div>
                    ))}
                    {!hasMultipleImages && (
                        <div className="col-span-2 row-span-2 bg-gray-200 rounded-lg flex items-center justify-center">
                            <span className="text-gray-400">No additional images</span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Tabs */}
                        <div className="bg-white rounded-lg shadow-sm border">
                            <div className="flex border-b">
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                                        activeTab === 'overview'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                    }`}
                                >
                                    Overview
                                </button>
                                <button
                                    onClick={() => setActiveTab('details')}
                                    className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                                        activeTab === 'details'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                    }`}
                                >
                                    Details & Hours
                                </button>
                                <button
                                    onClick={() => setActiveTab('reviews')}
                                    className={`flex-1 px-6 py-4 font-semibold transition-colors ${
                                        activeTab === 'reviews'
                                            ? 'text-blue-600 border-b-2 border-blue-600'
                                            : 'text-gray-600 hover:text-gray-900'
                                    }`}
                                >
                                    Reviews
                                </button>
                            </div>

                            <div className="p-6">
                                {activeTab === 'overview' && (
                                    <div className="space-y-6">
                                        <div>
                                            <h2 className="text-2xl font-bold mb-4">About This Place</h2>
                                            <p className="text-gray-700 text-lg leading-relaxed">
                                                {place.description}
                                            </p>
                                        </div>

                                        {/* Quick Facts */}
                                        <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                                            <div className="flex items-start gap-3">
                                                <span className="text-2xl">🎫</span>
                                                <div>
                                                    <div className="font-semibold text-gray-900">Admission</div>
                                                    <div className="text-gray-600">
                                                        {place.ticketPrice ? `$${place.ticketPrice} ${place.currency || 'USD'}` : 'Free'}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3">
                                                <span className="text-2xl">⏰</span>
                                                <div>
                                                    <div className="font-semibold text-gray-900">Hours</div>
                                                    <div className="text-gray-600">
                                                        {place.openingHours || 'Check locally'}
                                                    </div>
                                                </div>
                                            </div>
                                            {place.stars && (
                                                <div className="flex items-start gap-3">
                                                    <span className="text-2xl">⭐</span>
                                                    <div>
                                                        <div className="font-semibold text-gray-900">Rating</div>
                                                        <div className="text-gray-600">
                                                            {place.stars} Star {place.type === 'hotels' ? 'Hotel' : 'Rated'}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            {place.eventDate && (
                                                <div className="flex items-start gap-3">
                                                    <span className="text-2xl">📅</span>
                                                    <div>
                                                        <div className="font-semibold text-gray-900">Event Date</div>
                                                        <div className="text-gray-600">
                                                            {new Date(place.eventDate).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Amenities */}
                                        {place.amenities && place.amenities.length > 0 && (
                                            <div>
                                                <h3 className="font-semibold text-lg mb-3">Amenities</h3>
                                                <div className="grid grid-cols-2 gap-3">
                                                    {place.amenities.map((amenity: string, index: number) => (
                                                        <div key={index} className="flex items-center gap-2 text-gray-700">
                                                            <span className="text-green-600">✓</span>
                                                            <span>{amenity}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Facilities */}
                                        {place.facilities && place.facilities.length > 0 && (
                                            <div>
                                                <h3 className="font-semibold text-lg mb-3">Facilities</h3>
                                                <div className="grid grid-cols-2 gap-3">
                                                    {place.facilities.map((facility: string, index: number) => (
                                                        <div key={index} className="flex items-center gap-2 text-gray-700">
                                                            <span className="text-blue-600">•</span>
                                                            <span>{facility}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Tags */}
                                        {place.tags && place.tags.length > 0 && (
                                            <div>
                                                <h3 className="font-semibold text-lg mb-3">Popular Mentions</h3>
                                                <div className="flex flex-wrap gap-2">
                                                    {place.tags.map((tag, index) => (
                                                        <span 
                                                            key={index} 
                                                            className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors"
                                                        >
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'details' && (
                                    <div className="space-y-6">
                                        <div>
                                            <h2 className="text-2xl font-bold mb-4">Details</h2>
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-start py-3 border-b">
                                                    <span className="font-semibold text-gray-700">Type</span>
                                                    <span className="text-gray-900 capitalize">{place.type}</span>
                                                </div>
                                                <div className="flex justify-between items-start py-3 border-b">
                                                    <span className="font-semibold text-gray-700">Opening Hours</span>
                                                    <span className="text-gray-900">{place.openingHours || 'Not specified'}</span>
                                                </div>
                                                <div className="flex justify-between items-start py-3 border-b">
                                                    <span className="font-semibold text-gray-700">Ticket Price</span>
                                                    <span className="text-gray-900">
                                                        {place.ticketPrice ? `$${place.ticketPrice} ${place.currency || 'USD'}` : 'Free / Not specified'}
                                                    </span>
                                                </div>
                                                {place.phone && (
                                                    <div className="flex justify-between items-start py-3 border-b">
                                                        <span className="font-semibold text-gray-700">Phone</span>
                                                        <a href={`tel:${place.phone}`} className="text-blue-600 hover:underline">
                                                            {place.phone}
                                                        </a>
                                                    </div>
                                                )}
                                                {place.website && (
                                                    <div className="flex justify-between items-start py-3 border-b">
                                                        <span className="font-semibold text-gray-700">Website</span>
                                                        <a 
                                                            href={place.website} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer"
                                                            className="text-blue-600 hover:underline"
                                                        >
                                                            Visit Website →
                                                        </a>
                                                    </div>
                                                )}
                                                {place.email && (
                                                    <div className="flex justify-between items-start py-3 border-b">
                                                        <span className="font-semibold text-gray-700">Email</span>
                                                        <a href={`mailto:${place.email}`} className="text-blue-600 hover:underline">
                                                            {place.email}
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Suggested Duration */}
                                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                                            <div className="flex items-start gap-3">
                                                <span className="text-2xl">💡</span>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 mb-1">Suggested Duration</h3>
                                                    <p className="text-gray-600 text-sm">
                                                        {place.suggestedDuration || (
                                                            place.type === 'archaeological' ? '2-3 hours' :
                                                            place.type === 'entertainment' ? '3-5 hours' :
                                                            place.type === 'hotels' ? 'Overnight stay' :
                                                            'Event duration varies'
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'reviews' && (
                                    <div className="space-y-6">
                                        <div>
                                            <h2 className="text-2xl font-bold mb-2">Visitor Reviews</h2>
                                            <p className="text-gray-600 mb-6">
                                                Based on {place.reviewsCount || 0} reviews • Rating: {place.rating || 'N/A'}/5
                                            </p>
                                        </div>

                                        {/* Rating Breakdown */}
                                        <div className="bg-gray-50 rounded-lg p-6">
                                            <h3 className="font-semibold text-lg mb-4">Rating Breakdown</h3>
                                            <div className="space-y-3">
                                                {[5, 4, 3, 2, 1].map((star) => {
                                                    const percentage = place.rating ? Math.max(0, ((place.rating - (5 - star)) / star) * 100) : 0;
                                                    return (
                                                        <div key={star} className="flex items-center gap-3">
                                                            <span className="text-sm font-medium w-16">{star} stars</span>
                                                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                                <div 
                                                                    className="h-full bg-yellow-500"
                                                                    style={{ width: `${Math.min(100, percentage)}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        {/* Reviews List */}
                                        <div className="border-t pt-6">
                                            {place.reviews && place.reviews.length > 0 ? (
                                                <div className="space-y-6">
                                                    {place.reviews.map((review: any, idx: number) => (
                                                        <div key={idx} className="border-b pb-6 last:border-b-0">
                                                            <div className="flex items-start gap-4">
                                                                <img 
                                                                    src={review.userAvatar || `https://i.pravatar.cc/150?img=${idx + 1}`} 
                                                                    alt={review.userName}
                                                                    className="w-12 h-12 rounded-full"
                                                                />
                                                                <div className="flex-1">
                                                                    <div className="flex items-center justify-between mb-2">
                                                                        <div>
                                                                            <div className="font-semibold">{review.userName}</div>
                                                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                                <span>{new Date(review.date).toLocaleDateString()}</span>
                                                                                <span>•</span>
                                                                                <div className="flex items-center">
                                                                                    {'⭐'.repeat(review.rating)}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    {review.title && <h4 className="font-semibold mb-2">{review.title}</h4>}
                                                                    <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                                                                    <button className="mt-2 text-sm text-gray-600 hover:text-gray-900">
                                                                        👍 Helpful ({review.helpful || 0})
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-gray-600 italic text-center py-8">
                                                    No reviews yet. Be the first to share your experience!
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Contact Card */}
                        <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-6">
                            <h3 className="text-xl font-bold mb-4">Plan Your Visit</h3>
                            
                            {/* Map */}
                            <div className="mb-4">
                                <div className="bg-gray-200 h-48 rounded-lg flex items-center justify-center mb-3 overflow-hidden">
                                    {place.location?.coordinates ? (
                                        <img
                                            src={`https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/pin-s+3b82f6(${place.location.coordinates[0]},${place.location.coordinates[1]})/${place.location.coordinates[0]},${place.location.coordinates[1]},13,0/400x300@2x?access_token=pk.eyJ1IjoiZXhhbXBsZSIsImEiOiJjazBleHB1emUwMDAwM2JxdHVpenZwaHhuIn0.example`}
                                            alt="Map"
                                            className="w-full h-full object-cover"
                                            onError={(e) => {
                                                e.currentTarget.src = '';
                                                e.currentTarget.alt = '🗺️ Map Preview';
                                            }}
                                        />
                                    ) : (
                                        <span className="text-gray-500 text-4xl">🗺️</span>
                                    )}
                                </div>
                                <p className="text-sm text-gray-600 mb-2">
                                    <strong>Address:</strong> {place.address || 'Not specified'}
                                </p>
                                {place.location?.coordinates && (
                                    <a
                                        href={`https://www.google.com/maps?q=${place.location.coordinates[1]},${place.location.coordinates[0]}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:underline text-sm font-medium flex items-center gap-1"
                                    >
                                        📍 Open in Google Maps →
                                    </a>
                                )}
                            </div>

                            {/* Contact Info */}
                            <div className="space-y-3 border-t pt-4">
                                {place.phone && (
                                    <a href={`tel:${place.phone}`} className="flex items-center gap-2 text-gray-700 hover:text-blue-600">
                                        <span>📞</span>
                                        <span className="text-sm">{place.phone}</span>
                                    </a>
                                )}
                                {place.website && (
                                    <a 
                                        href={place.website} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                                    >
                                        <span>🌐</span>
                                        <span className="text-sm truncate">Website</span>
                                    </a>
                                )}
                                {place.email && (
                                    <a href={`mailto:${place.email}`} className="flex items-center gap-2 text-gray-700 hover:text-blue-600">
                                        <span>✉️</span>
                                        <span className="text-sm truncate">{place.email}</span>
                                    </a>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="mt-6 space-y-2">
                                <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                                    Book Now
                                </button>
                                <button className="w-full border border-gray-300 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors">
                                    Save to Trip
                                </button>
                            </div>
                        </div>

                        {/* Tips Box */}
                        <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-lg p-6">
                            <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                                <span>💡</span>
                                <span>Tips for Visiting</span>
                            </h3>
                            <ul className="space-y-2 text-sm text-gray-700">
                                {place.tips && place.tips.length > 0 ? (
                                    place.tips.map((tip: any, idx: number) => (
                                        <li key={idx} className="flex items-start gap-2">
                                            <span className="text-amber-600">•</span>
                                            <span>{tip.text}</span>
                                        </li>
                                    ))
                                ) : (
                                    <>
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-600">•</span>
                                            <span>Arrive early to avoid crowds</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-600">•</span>
                                            <span>Bring water and sun protection</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-600">•</span>
                                            <span>Photography may be restricted</span>
                                        </li>
                                        <li className="flex items-start gap-2">
                                            <span className="text-amber-600">•</span>
                                            <span>Guided tours are recommended</span>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
