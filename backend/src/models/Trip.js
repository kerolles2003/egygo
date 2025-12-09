import mongoose from 'mongoose';

/**
 * Trip Model - Multi-place itinerary with comprehensive pricing
 * Supports detailed itinerary planning with multiple attractions/places
 */

// Itinerary item schema for each place in the trip
const itineraryItemSchema = new mongoose.Schema(
  {
    place: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Attraction',
      required: false, // Changed from true to false to support province-based trips
    },
    visitDurationMinutes: {
      type: Number,
      required: true,
      min: 1,
    },
    notes: {
      type: String,
      maxlength: 500,
    },
    ticketRequired: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const tripSchema = new mongoose.Schema(
  {
    tourist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    guide: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Guide',
      required: false, // NEW FLOW: Guide is optional at creation - selected later
      index: true,
      default: null,
    },
    selectedGuide: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Guide',
      index: true,
      default: null,
      // NEW FLOW: The guide selected by tourist for this trip
    },
    candidateGuides: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Guide',
      default: [],
      // NEW FLOW: List of compatible guides for this trip
    },
    offers: [
      {
        guide: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Guide',
          required: true,
        },
        proposedPrice: {
          type: Number,
          min: 0,
        },
        proposedStartAt: {
          type: Date,
        },
        note: {
          type: String,
          maxlength: 1000,
        },
        status: {
          type: String,
          enum: ['pending', 'accepted', 'rejected'],
          default: 'pending',
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    callSessions: [
      {
        callId: {
          type: String,
          required: true,
        },
        guideId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Guide',
        },
        startedAt: {
          type: Date,
        },
        endedAt: {
          type: Date,
        },
        duration: {
          type: Number, // in seconds
        },
        summary: {
          type: String,
          maxlength: 2000,
        },
        negotiatedPrice: {
          type: Number,
          min: 0,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    itinerary: {
      type: [itineraryItemSchema],
      default: [],
    },
    callId: {
      type: String,
      index: true,
      // DEPRECATED: Use callSessions array instead
    },
    negotiatedPrice: {
      type: Number,
      required: false, // NEW FLOW: Optional until negotiation completes
      min: 0,
    },
    startAt: {
      type: Date,
      required: true,
      index: true,
    },
    totalDurationMinutes: {
      type: Number,
      // CHANGED: Optional - may be determined later or during the trip
      min: 1,
    },
    endAt: {
      type: Date,
      // CHANGED: Optional - calculated when totalDurationMinutes is known
    },
    meetingPoint: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
      },
    },
    meetingAddress: {
      type: String,
      trim: true,
    },
    provinceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Province',
      index: true,
    },
    price: {
      type: Number,
      // DEPRECATED: Use negotiatedPrice instead
      min: 0,
    },
    priceBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
      // Structure: { guideFee: Number, tickets: Number, serviceFee: Number, total: Number }
      // total must equal negotiatedPrice
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'deposit_paid', 'refunded'],
      default: 'unpaid',
      index: true,
    },
    status: {
      type: String,
      enum: [
        'draft',                  // NEW: Initial creation state
        'selecting_guide',        // NEW: Tourist is browsing/selecting a guide
        'awaiting_call',          // NEW: Guide selected, ready for call
        'pending_confirmation',   // NEW: Call completed, waiting for guide to accept/reject
        'pending',                // OLD: Kept for backward compatibility
        'confirmed',              // Guide accepted
        'in_progress',            // Trip is happening
        'completed',              // Trip finished
        'cancelled',              // Cancelled by tourist/guide
        'rejected',               // Guide rejected
        'archived',               // Archived old trip
        'proposal'                // OLD: Proposal state
      ],
      default: 'selecting_guide', // NEW DEFAULT: Start with guide selection
      index: true,
    },
    proposal: {
      proposer: {
        type: String,
        enum: ['guide', 'tourist'],
      },
      proposedItinerary: {
        type: [itineraryItemSchema],
      },
      proposedStartAt: {
        type: Date,
      },
      note: {
        type: String,
        maxlength: 1000,
      },
      createdAt: {
        type: Date,
      },
    },
    proposalHistory: [
      {
        proposer: {
          type: String,
          enum: ['guide', 'tourist'],
        },
        proposedItinerary: {
          type: [itineraryItemSchema],
        },
        proposedStartAt: {
          type: Date,
        },
        note: {
          type: String,
          maxlength: 1000,
        },
        action: {
          type: String,
          enum: ['proposed', 'accepted', 'rejected'],
        },
        actionBy: {
          type: String,
          enum: ['guide', 'tourist'],
        },
        rejectionNote: {
          type: String,
          maxlength: 500,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    meta: {
      createdFromPlaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Attraction',
      },
      createdFromCallId: {
        type: String,
        // DEPRECATED: Use callId field instead
      },
      callId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CallSession',
        // DEPRECATED: Use top-level callId field instead
      },
      agreementSource: {
        type: String,
        enum: ['call', 'manual', 'proposal', 'new_flow', 'in_app'],
        // Tracks how the agreement was reached
        // 'new_flow': Trip created via new trip-first flow
        // 'in_app': Generic in-app creation
      },
      agreementNote: {
        type: String,
        maxlength: 1000,
        // Optional note explaining the agreement if not from call
      },
    },
    // Legacy fields for backward compatibility
    notes: {
      type: String,
      maxlength: 500,
    },
    cancellationReason: {
      type: String,
    },
    cancelledBy: {
      type: String,
      enum: ['tourist', 'guide', 'admin'],
    },
    cancelledAt: {
      type: Date,
    },
    review: {
      rating: {
        type: Number,
        min: 1,
        max: 5,
        default: null,
      },
      comment: {
        type: String,
        maxlength: 500,
        default: null,
      },
      reviewedAt: {
        type: Date,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

// GeoJSON index for location-based queries
tripSchema.index({ meetingPoint: '2dsphere' });

// Compound indexes for efficient queries
tripSchema.index({ guide: 1, startAt: 1, status: 1 });
tripSchema.index({ tourist: 1, startAt: -1 });
tripSchema.index({ status: 1, startAt: 1 });

const Trip = mongoose.model('Trip', tripSchema);

export default Trip;
