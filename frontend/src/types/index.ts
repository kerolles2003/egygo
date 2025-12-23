export interface User {
    _id: string;
    email: string;
    name: string;
    phone?: string;
    role: 'tourist' | 'guide' | 'admin';
    isEmailVerified: boolean;
    isActive: boolean;
    avatar?: {
        url: string;
        publicId: string;
    };
    createdAt: string;
    updatedAt: string;
    preferences?: string[];
}

export interface GalleryImage {
    _id: string;
    url: string;
    publicId: string;
    uploadedAt: string;
}

export interface ReviewAspects {
    communication?: number;
    knowledge?: number;
    professionalism?: number;
    friendliness?: number;
}

export interface Review {
    _id: string;
    guide: Guide | string;
    tourist: User;
    trip: Trip | string;
    rating: number;
    comment?: string;
    aspects?: ReviewAspects;
    response?: {
        text: string;
        respondedAt: string;
    };
    helpfulCount: number;
    isVerified: boolean;
    isHidden: boolean;
    createdAt: string;
    updatedAt: string;
    aspectsAverage?: number;
}

export interface ReviewStats {
    averageRating: number;
    totalReviews: number;
    averageCommunication?: number;
    averageKnowledge?: number;
    averageProfessionalism?: number;
    averageFriendliness?: number;
    distribution?: {
        1: number;
        2: number;
        3: number;
        4: number;
        5: number;
    };
}

export interface Guide {
    _id: string;
    user: User;
    name?: string; // Flattened or direct name
    isVerified: boolean;
    canEnterArchaeologicalSites: boolean;
    isLicensed: boolean;
    languages: string[];
    pricePerHour: number;
    bio?: string;
    rating: number;
    ratingCount?: number;
    experienceYears?: number;
    totalTrips: number;
    documents?: GuideDocument[];
    gallery?: GalleryImage[];
    location?: {
        type: 'Point';
        coordinates: [number, number];
        address?: string;
    };
    province?: Province | string;
    provinces?: Province[] | string[];
}


export interface Trip {
    _id: string;
    tourist: User;
    guide?: Guide | string; // Legacy field, kept for compatibility
    selectedGuide?: Guide | string; // New flow field
    startAt: string;
    durationHours?: number; // Legacy
    totalDurationMinutes?: number; // New flow
    meetingAddress?: string;
    meetingPoint?: {
        type: 'Point';
        coordinates: [number, number];
        address?: string;
    };
    provinceId?: string; // New flow
    notes?: string;
    status: 'draft' | 'selecting_guide' | 'awaiting_call' | 'in_call' | 'pending_confirmation' | 'awaiting_payment' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'rejected' | 'archived' | 'pending';
    totalPrice?: number;
    negotiatedPrice?: number;
    paymentStatus?: 'unpaid' | 'pending' | 'paid' | 'deposit_paid' | 'refunded';
    stripeSessionId?: string | null;
    stripePaymentIntentId?: string | null;
    currency?: string;
    cancellationReason?: string;
    cancelledBy?: 'tourist' | 'guide' | 'admin';
    cancelledAt?: string;
    itinerary?: TripItineraryItem[];
    candidateGuides?: Guide[] | string[];
    callSessions?: CallSession[];
    callId?: string; // Active call ID for the trip (legacy field, check meta.callId instead)
    meta?: {
        callId?: string;
        createdFromPlaceId?: string;
        agreementSource?: string;
        agreementNote?: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface CreateTripRequest {
    startAt: string;
    meetingAddress: string;
    meetingPoint?: {
        type: 'Point';
        coordinates: [number, number];
    };
    totalDurationMinutes?: number;
    notes?: string;
    itinerary?: {
        placeId: string;
        visitDurationMinutes: number;
        notes?: string;
    }[];
    createdFromPlaceId?: string;
    provinceId?: string;
    meta?: any;
}

export interface UpdateProfileRequest {
    name?: string;
    phone?: string;
    bio?: string;
    pricePerHour?: number;
    languages?: string[];
    preferences?: string[];
    province?: string;
    provinces?: string[];
}

export interface GuideDocument {
    _id: string;
    url: string;
    publicId: string;
    type: 'id_document' | 'tourism_card' | 'english_certificate' | 'other';
    status: 'pending' | 'approved' | 'rejected';
    note?: string;
    uploadedAt: string;
}



export interface CallSession {
    callId: string; // Used in trip.callSessions
    _id?: string; // Used when fetching call session directly
    tripId?: string;
    channelName?: string;
    status?: 'active' | 'ended';
    startedAt: string;
    endedAt?: string;
    duration?: number;
    summary?: string;
    negotiatedPrice?: number;
    endReason?: string;
    participants?: {
        userId: string;
        role: 'tourist' | 'guide';
        joinedAt: string;
        leftAt?: string;
    }[];
}

export interface JoinCallResponse {
    appId: string;
    channelName: string;
    uid: number;
    token: string;
    role: string;
    callId: string;
    tripId: string;
}

export interface TripItineraryItem {
    placeId: string;
    visitDurationMinutes: number;
    ticketRequired?: boolean;
    notes?: string;
}

export interface Attraction {
    _id: string;
    name: string;
    description?: string;
    location: {
        type: 'Point';
        coordinates: [number, number];
        address: string;
        city?: string;
    };
    images: {
        url: string;
        publicId: string;
    }[];
    openingHours?: string;
    ticketPrice?: number;
    category: 'historical' | 'museum' | 'religious' | 'natural' | 'entertainment' | 'other';
    isActive: boolean;
}

export interface Province {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    coverImage?: string;
    population?: number;
    area?: number;
    capital?: string;
    location?: {
        type: 'Point';
        coordinates: [number, number];
    };
    isActive?: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface PlaceReview {
    userName: string;
    userAvatar?: string;
    rating: number;
    title?: string;
    comment: string;
    date: string;
    helpful: number;
}

export interface PlaceTip {
    text: string;
    category: 'timing' | 'money' | 'safety' | 'general';
}

export interface Place {
    _id: string;
    name: string;
    slug: string;
    type?: string;
    description?: string;
    shortDescription?: string;
    province?: Province | string;
    location?: {
        type: 'Point';
        coordinates: [number, number];
        address?: string;
    };
    address?: string;
    images?: string[] | { url: string; publicId: string }[];
    category?: string;
    rating?: number;
    reviewsCount?: number;
    isActive?: boolean;
    tags?: string[];
    ticketPrice?: number;
    currency?: string;
    openingHours?: string;
    phone?: string;
    website?: string;
    email?: string;
    eventDate?: string | null;
    stars?: number;
    reviews?: PlaceReview[];
    tips?: PlaceTip[];
    amenities?: string[];
    facilities?: string[];
    suggestedDuration?: string;
    bestTimeToVisit?: string;
    viewsCount?: number;
}

export interface AuthResponse {
    success: boolean;
    message?: string;
    data: {
        user: User;
        accessToken: string;
        refreshToken: string;
    };
}

export interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination?: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

// New Flow Specific Responses
export interface CreateTripResponse {
    success: boolean;
    message: string;
    data: Guide[]; // Available guides
    pagination: {
        total: number;
        page: number;
        pages: number;
    };
    trip: Trip;
    nextStep: string;
    nextEndpoint: string;
}

export interface GetGuidesResponse {
    success: boolean;
    data: Guide[];
    pagination: {
        total: number;
        page: number;
        pages: number;
    };
    trip: Trip;
}

export interface SelectGuideResponse {
    success: boolean;
    message: string;
    trip: Trip;
    guide: Guide;
    nextStep: string;
    nextEndpoint: string;
}

export interface InitiateCallResponse {
    success: boolean;
    message: string;
    callId: string;
    callSession: CallSession;
    trip: Trip;
    guide: {
        id: string;
        name: string;
    };
    token?: string;
}

export interface EndCallResponse {
    success: boolean;
    message: string;
    trip: Trip;
    callSummary: {
        callId: string;
        duration: number;
        summary: string;
        negotiatedPrice: number;
    };
    nextStep: string;
}

export interface ApiError {
    success: boolean;
    message: string;
    errors?: {
        field: string;
        message: string;
    }[];
}

// Request Types
export interface RegisterRequest {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: 'tourist' | 'guide';
}

export interface LoginRequest {
    email: string;
    password: string;
    name?: string; // Sometimes used for auto-register
}


