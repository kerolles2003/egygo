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

export interface Guide {
    _id: string;
    user: User;
    isVerified: boolean;
    canEnterArchaeologicalSites: boolean;
    isLicensed: boolean;
    languages: string[];
    pricePerHour: number;
    bio?: string;
    rating: number;
    totalTrips: number;
    documents?: GuideDocument[];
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

export interface Trip {
    _id: string;
    tourist: User;
    guide?: Guide;
    startAt: string;
    durationHours?: number;
    meetingAddress?: string;
    meetingPoint?: {
        type: 'Point';
        coordinates: [number, number];
        address: string;
    };
    notes?: string;
    status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'selecting_guide' | 'awaiting_call' | 'pending_confirmation' | 'rejected';
    totalPrice?: number;
    cancellationReason?: string;
    cancelledBy?: 'tourist' | 'guide' | 'admin';
    cancelledAt?: string;
    itinerary?: TripItineraryItem[];
    candidateGuides?: Guide[];
    callSessions?: CallSession[];
    createdAt: string;
    updatedAt: string;
}

export interface CallSession {
    _id: string;
    tripId: string;
    channelName: string;
    status: 'active' | 'ended';
    startedAt: string;
    endedAt?: string;
    participants: {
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
    ticketRequired: boolean;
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
    image?: {
        url: string;
        publicId: string;
    };
    location?: {
        type: 'Point';
        coordinates: [number, number];
    };
    isActive: boolean;
}

export interface Place {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    province: Province | string;
    location: {
        type: 'Point';
        coordinates: [number, number];
        address: string;
    };
    images: {
        url: string;
        publicId: string;
    }[];
    category: string;
    rating: number;
    reviewsCount: number;
    isActive: boolean;
    tags?: string[];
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
        ticketRequired: boolean;
        notes?: string;
    }[];
    // Optional fields for direct creation
    guideId?: string;
    negotiatedPrice?: number;
    agreedByBoth?: boolean;
    agreementNote?: string;
    durationHours?: number; // Kept for form compatibility if needed, but should be mapped to totalDurationMinutes
}

export interface UpdateProfileRequest {
    name?: string;
    phone?: string;
    bio?: string;
    pricePerHour?: number;
    languages?: string[];
    preferences?: string[];
}
