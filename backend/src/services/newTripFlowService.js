import mongoose from "mongoose";
import tripRepository from "../repositories/tripRepository.js";
import guideRepository from "../repositories/guideRepository.js";
import userRepository from "../repositories/userRepository.js";
import attractionRepository from "../repositories/attractionRepository.js";
import * as placeRepository from "../repositories/placeRepository.js";
import callService from "./callService.js";
import notificationService from "./notificationService.js";
import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  AUDIT_ACTIONS,
} from "../utils/constants.js";
import { logAudit } from "../utils/auditLogger.js";

/**
 * NEW TRIP FLOW SERVICE
 *
 * Implements the redesigned trip creation flow:
 * 1. Tourist creates trip (NO guide selected)
 * 2. System suggests compatible guides
 * 3. Tourist selects a guide
 * 4. Tourist initiates call with selected guide
 * 5. After call, guide accepts/rejects
 * 6. Trip becomes confirmed or rejected
 */
class NewTripFlowService {
  /**
   * STEP 1: Create trip without guide selection
   * Status after creation: 'selecting_guide'
   */
  async createTripWithoutGuide(touristId, tripData, ipAddress, userAgent) {
    const {
      startAt,
      meetingAddress,
      meetingPoint,
      totalDurationMinutes,
      itinerary,
      notes,
      createdFromPlaceId,
      provinceId, // Optional: manually selected province
    } = tripData;

    // Validate provinceId if provided
    if (provinceId && !mongoose.Types.ObjectId.isValid(provinceId)) {
      throw new Error("Invalid province ID");
    }

    // Validate tourist exists
    const tourist = await userRepository.findById(touristId);
    if (!tourist) {
      throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    if (tourist.role !== "tourist") {
      throw new Error("Only tourists can create trips");
    }

    // Validate start time is in future
    const startDate = new Date(startAt);
    if (startDate <= new Date()) {
      throw new Error("Trip start time must be in the future");
    }

    // Validate places in itinerary if provided and linked to database
    if (itinerary && itinerary.length > 0) {
      for (const item of itinerary) {
        if (item.placeId) {
          try {
            // Try both ObjectId and slug lookup
            let place = null;
            try {
              place = await attractionRepository.findById(item.placeId);
            } catch (err) {
              // If ObjectId lookup fails, try slug lookup
              console.log(
                `[NewTripFlow] ObjectId lookup failed for ${item.placeId}, trying as slug...`
              );
            }

            if (!place) {
              console.warn(
                `[NewTripFlow] Place not found: ${item.placeId}. Continuing without place reference.`
              );
            }
          } catch (error) {
            console.warn(
              `[NewTripFlow] Error looking up place ${item.placeId}:`,
              error.message
            );
            // Continue processing - do NOT throw
          }
        }
      }
    }

    // Handle createdFromPlaceId - lookup and log if not found, but don't fail
    let resolvedCreatedFromPlaceId = null;
    let resolvedProvinceId = provinceId || null;

    if (createdFromPlaceId) {
      try {
        // Use placeRepository to find the place and its province
        let place = await placeRepository.findById(createdFromPlaceId);

        if (place) {
          resolvedCreatedFromPlaceId = place._id;
          if (place.province) {
            resolvedProvinceId = place.province._id || place.province;
          }
        } else {
          console.warn(
            `[NewTripFlow] Place not found for createdFromPlaceId: ${createdFromPlaceId}. Creating trip without place reference.`
          );
        }
      } catch (error) {
        console.warn(
          `[NewTripFlow] Error looking up createdFromPlaceId ${createdFromPlaceId}:`,
          error.message
        );
        // Continue processing - do NOT throw
      }
    } else if (!resolvedProvinceId) {
      // If neither place nor province is provided, throw error
      throw new Error(
        "Trip must have either a place (createdFromPlaceId) or a provinceId."
      );
    }

    // Extract meta from tripData if provided, or use defaults
    const meta = tripData.meta || {};
    const agreementSource = meta.agreementSource || "new_flow";
    const agreementNote = meta.agreementNote || null;

    console.log(`[NewTripFlow] Creating trip with meta:`, {
      agreementSource,
      agreementNote,
      createdFromPlaceId: resolvedCreatedFromPlaceId,
    });

    // Prepare trip creation data
    const tripCreateData = {
      tourist: touristId,
      guide: null, // NO guide at creation
      selectedGuide: null, // Will be set when tourist selects
      candidateGuides: [], // Will be populated by system
      offers: [], // Guides can submit offers
      callSessions: [], // Call history
      status: "selecting_guide", // NEW FLOW: Start with guide selection
      startAt: startDate,
      meetingAddress,
      totalDurationMinutes: totalDurationMinutes || 240,
      itinerary: itinerary || [],
      notes,
      meta: {
        createdFromPlaceId: resolvedCreatedFromPlaceId,
        agreementSource,
        agreementNote,
        provinceId: resolvedProvinceId, // Store in meta as well for backup
      },
      provinceId: resolvedProvinceId, // Store at top level
    };

    // Only include meetingPoint if it has valid coordinates
    if (
      meetingPoint &&
      meetingPoint.coordinates &&
      meetingPoint.coordinates.length === 2
    ) {
      tripCreateData.meetingPoint = meetingPoint;
    }

    // Create trip with new flow status
    const trip = await tripRepository.create(tripCreateData);

    // Log audit
    await logAudit({
      userId: touristId,
      action: AUDIT_ACTIONS.CREATE_TRIP,
      resourceType: "trip",
      resourceId: trip._id,
      details: {
        status: "selecting_guide",
        startAt: startDate,
        hasItinerary: itinerary && itinerary.length > 0,
      },
      ipAddress,
      userAgent,
    });

    // Fetch available guides immediately
    let availableGuides = [];
    let pagination = { total: 0, page: 1, pages: 0 };

    try {
      // Build query for compatible guides
      const query = {
        // isVerified: true, // Allow unverified guides for now
      };

      // Filter by province if available
      if (resolvedProvinceId) {
        query.$or = [
          { province: resolvedProvinceId },
          { provinces: resolvedProvinceId },
        ];
      }

      // Get all verified guides
      let guides = await guideRepository.findAll(query);

      // Filter by location if meeting point provided
      if (trip.meetingPoint && trip.meetingPoint.coordinates) {
        const maxDistance = 50; // 50km default radius
        guides = guides.filter((guide) => {
          if (!guide.location || !guide.location.coordinates) return false;

          // Calculate distance (simplified)
          const [tripLng, tripLat] = trip.meetingPoint.coordinates;
          const [guideLng, guideLat] = guide.location.coordinates;

          const distance =
            Math.sqrt(
              Math.pow(tripLat - guideLat, 2) + Math.pow(tripLng - guideLng, 2)
            ) * 111; // Rough km conversion

          return distance <= maxDistance;
        });
      }

      // Sort by rating (descending)
      guides.sort((a, b) => (b.rating || 0) - (a.rating || 0));

      // Update candidate guides in trip
      const candidateIds = guides.map((g) => g._id);
      await this._updateTripCandidateGuides(trip._id, candidateIds);

      // Apply pagination (first page, limit 20)
      const limit = 20;
      availableGuides = guides.slice(0, limit);

      pagination = {
        total: guides.length,
        page: 1,
        pages: Math.ceil(guides.length / limit) || 1,
      };

      console.log(
        `[NewTripFlow] Fetched ${guides.length} compatible guides for trip ${trip._id}`
      );
    } catch (guideError) {
      console.error(
        "[NewTripFlow] Failed to fetch guides:",
        guideError.message
      );
      // Continue - trip is created, just no guides returned
      availableGuides = [];
      pagination = { total: 0, page: 1, pages: 0 };
    }

    return {
      message: "Trip created successfully. Now select a guide to continue.",
      data: availableGuides,
      pagination,
      trip,
      nextStep: "select_guide",
      nextEndpoint: `/api/tourist/trips/${trip._id}/guides`,
    };
  }

  /**
   * STEP 2: Get compatible guides for the trip
   * Filters guides based on:
   * - Location (if meeting point provided)
   * - Availability
   * - Verification status
   * - Languages (if specified)
   */
  async getTripCompatibleGuides(tripId, filters = {}) {
    const trip = await tripRepository.findById(tripId);
    if (!trip) {
      throw new Error(ERROR_MESSAGES.TRIP_NOT_FOUND);
    }

    // If trip already has a confirmed guide or is past the selection stage, return empty
    if (
      trip.status === "in_call" ||
      trip.status === "pending_confirmation" ||
      trip.status === "confirmed" ||
      trip.status === "in_progress" ||
      trip.status === "completed"
    ) {
      return {
        guides: [],
        pagination: { total: 0, page: 1, limit: 20, pages: 0 },
        trip,
      };
    }

    if (trip.status !== "selecting_guide" && trip.status !== "awaiting_call") {
      throw new Error(
        "Cannot get guides for trips that already have a confirmed guide"
      );
    }

    // Build query for compatible guides
    const query = {
      // isVerified: true, // Allow unverified guides for now
      isActive: true, // Ensure guide is active
    };

    // Resolve province ID (handle both place-based and province-based)
    let resolvedProvinceId = trip.provinceId;

    // If not directly on trip, try to resolve from place if available
    if (!resolvedProvinceId && trip.meta && trip.meta.createdFromPlaceId) {
      try {
        const place = await placeRepository.findById(
          trip.meta.createdFromPlaceId
        );
        if (place && place.province) {
          resolvedProvinceId = place.province._id || place.province;
        }
      } catch (err) {
        console.warn(
          `[NewTripFlow] Failed to resolve province from place ${trip.meta.createdFromPlaceId}:`,
          err.message
        );
      }
    }

    console.log("[GUIDES_DEBUG] tripId =", trip._id.toString());
    console.log("[GUIDES_DEBUG] trip.provinceId =", trip.provinceId);
    console.log(
      "[GUIDES_DEBUG] derivedProvinceId used for filter =",
      resolvedProvinceId
    );

    // Filter by province if we have one
    if (resolvedProvinceId) {
      query.$or = [
        { province: resolvedProvinceId },
        { provinces: resolvedProvinceId },
      ];
    } else {
      console.log(
        "[GUIDES_DEBUG] No provinceId found for trip",
        trip._id.toString()
      );
    }

    // Filter by language if specified
    if (filters.language) {
      query.languages = filters.language;
    }

    console.log("[GUIDES_DEBUG] final guide filter =", JSON.stringify(query));

    // DEBUG: Count total guides and guides in this province
    const totalGuides = await guideRepository.countDocuments({});
    console.log("[GUIDES_DEBUG] total guides in this DB =", totalGuides);

    if (resolvedProvinceId) {
      const totalInProvince = await guideRepository.countDocuments({
        $or: [
          { province: resolvedProvinceId },
          { provinces: resolvedProvinceId },
        ],
      });
      console.log(
        "[GUIDES_DEBUG] total guides in this province =",
        totalInProvince
      );
    }

    // Get all verified guides
    let guides = await guideRepository.findAll(query);
    console.log("[GUIDES_DEBUG] guides found by query =", guides.length);

    // Filter by location if meeting point provided
    if (trip.meetingPoint && trip.meetingPoint.coordinates) {
      const maxDistance = filters.maxDistanceKm || 50; // 50km default radius
      guides = guides.filter((guide) => {
        if (!guide.location || !guide.location.coordinates) {
          console.log(
            `[GUIDES_DEBUG] Filtering out guide ${guide._id} - no location data`
          );
          return false;
        }

        // Calculate distance (simplified - should use proper geo query)
        const [tripLng, tripLat] = trip.meetingPoint.coordinates;
        const [guideLng, guideLat] = guide.location.coordinates;

        const distance =
          Math.sqrt(
            Math.pow(tripLat - guideLat, 2) + Math.pow(tripLng - guideLng, 2)
          ) * 111; // Rough km conversion

        if (distance > maxDistance) {
          console.log(
            `[GUIDES_DEBUG] Filtering out guide ${guide._id} - distance ${distance}km > ${maxDistance}km`
          );
          return false;
        }
        return true;
      });
    } else {
      console.log(
        "[GUIDES_DEBUG] Trip has no meetingPoint coordinates, skipping location filter"
      );
    }

    // Sort by rating (descending)
    guides.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    // Apply pagination
    const page = parseInt(filters.page || 1);
    const limit = parseInt(filters.limit || 20);
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const paginatedGuides = guides.slice(startIndex, endIndex);

    // Update candidate guides in trip for reference using robust fallback sequence
    const candidateIds = guides.map((g) => g._id);
    await this._updateTripCandidateGuides(tripId, candidateIds);

    return {
      guides: paginatedGuides,
      pagination: {
        total: guides.length,
        page,
        pages: Math.ceil(guides.length / limit),
      },
      trip: {
        id: trip._id,
        startAt: trip.startAt,
        meetingAddress: trip.meetingAddress,
        status: trip.status,
      },
    };
  }

  /**
   * Robust helper to update trip's candidateGuides field
   * Uses multiple fallback strategies to ensure compatibility
   * @private
   * @param {String} tripId - Trip ID
   * @param {Array} candidateIds - Array of guide IDs
   */
  async _updateTripCandidateGuides(tripId, candidateIds) {
    const logContext = {
      action: "updateCandidateGuides",
      tripId: tripId.toString().substring(0, 8) + "...", // Truncate for privacy
      candidateGuidesCount: candidateIds.length,
    };

    // Strategy 1: Use findByIdAndUpdate (preferred - returns updated document)
    if (typeof tripRepository.findByIdAndUpdate === "function") {
      try {
        console.log("[NewTripFlow]", {
          ...logContext,
          attemptMethod: "findByIdAndUpdate",
        });
        await tripRepository.findByIdAndUpdate(tripId, {
          candidateGuides: candidateIds,
        });
        console.log("[NewTripFlow]", {
          ...logContext,
          attemptMethod: "findByIdAndUpdate",
          success: true,
        });
        return;
      } catch (error) {
        console.warn("[NewTripFlow] findByIdAndUpdate failed:", {
          ...logContext,
          error: error.message,
        });
        // Continue to next strategy
      }
    }

    // Strategy 2: Use updateOne (efficient for simple updates)
    if (typeof tripRepository.updateOne === "function") {
      try {
        console.log("[NewTripFlow]", {
          ...logContext,
          attemptMethod: "updateOne",
        });
        await tripRepository.updateOne(
          { _id: tripId },
          { $set: { candidateGuides: candidateIds } }
        );
        console.log("[NewTripFlow]", {
          ...logContext,
          attemptMethod: "updateOne",
          success: true,
        });
        return;
      } catch (error) {
        console.warn("[NewTripFlow] updateOne failed:", {
          ...logContext,
          error: error.message,
        });
        // Continue to next strategy
      }
    }

    // Strategy 3: Load-mutate-save pattern (most compatible but slower)
    if (
      typeof tripRepository.findById === "function" &&
      typeof tripRepository.save === "function"
    ) {
      try {
        console.log("[NewTripFlow]", {
          ...logContext,
          attemptMethod: "load-mutate-save",
        });
        const trip = await tripRepository.findById(tripId);
        if (trip) {
          trip.candidateGuides = candidateIds;
          await tripRepository.save(trip);
          console.log("[NewTripFlow]", {
            ...logContext,
            attemptMethod: "load-mutate-save",
            success: true,
          });
          return;
        }
      } catch (error) {
        console.warn("[NewTripFlow] load-mutate-save failed:", {
          ...logContext,
          error: error.message,
        });
        // Continue to next strategy
      }
    }

    // Strategy 4: Use compatibility update method (last resort)
    if (typeof tripRepository.update === "function") {
      try {
        console.log("[NewTripFlow]", {
          ...logContext,
          attemptMethod: "update",
        });
        await tripRepository.update(tripId, { candidateGuides: candidateIds });
        console.log("[NewTripFlow]", {
          ...logContext,
          attemptMethod: "update",
          success: true,
        });
        return;
      } catch (error) {
        console.warn("[NewTripFlow] update failed:", {
          ...logContext,
          error: error.message,
        });
        // Continue to next strategy
      }
    }

    // Strategy 5: Direct Mongoose call (emergency fallback)
    try {
      console.log("[NewTripFlow]", {
        ...logContext,
        attemptMethod: "direct-mongoose",
      });
      const Trip = (await import("../models/Trip.js")).default;
      await Trip.updateOne(
        { _id: tripId },
        { $set: { candidateGuides: candidateIds } }
      );
      console.log("[NewTripFlow]", {
        ...logContext,
        attemptMethod: "direct-mongoose",
        success: true,
      });
      return;
    } catch (error) {
      console.error("[NewTripFlow] All update strategies failed:", {
        ...logContext,
        error: error.message,
      });
      // Don't throw - this is not critical enough to fail the entire request
      // The guides list is still returned to the user
      console.error(
        "[NewTripFlow] WARNING: candidateGuides not persisted to database"
      );
    }
  }

  /**
   * STEP 3: Tourist selects a guide for the trip
   * Status change: 'selecting_guide' → 'awaiting_call'
   */
  async selectGuideForTrip(tripId, touristId, guideId, ipAddress, userAgent) {
    const trip = await tripRepository.findById(tripId);
    if (!trip) {
      throw new Error(ERROR_MESSAGES.TRIP_NOT_FOUND);
    }

    // Verify tourist owns this trip - handle both populated and non-populated tourist field
    const tripTouristId = trip.tourist?._id
      ? trip.tourist._id.toString()
      : trip.tourist.toString();
    if (tripTouristId !== touristId.toString()) {
      throw new Error("You can only select guides for your own trips");
    }

    // Verify trip is in correct status (allow re-selection if still awaiting call)
    if (trip.status !== "selecting_guide" && trip.status !== "awaiting_call") {
      throw new Error(
        `Cannot select guide for trip with status: ${trip.status}`
      );
    }

    // Verify guide exists and is verified
    const guide = await guideRepository.findById(guideId);
    if (!guide) {
      throw new Error(ERROR_MESSAGES.GUIDE_NOT_FOUND);
    }

    // if (!guide.isVerified) {
    //   throw new Error("Selected guide must be verified");
    // }

    // Update trip with selected guide
    const updatedTrip = await tripRepository.update(tripId, {
      selectedGuide: guideId,
      guide: guideId, // Also set legacy field for compatibility
      status: "awaiting_call",
    });

    // Notify guide that they were selected
    await notificationService.notifyGuideSelected(guide, trip);

    // Log audit
    await logAudit({
      userId: touristId,
      action: "SELECT_GUIDE_FOR_TRIP",
      resourceType: "trip",
      resourceId: trip._id,
      details: {
        guideId,
        previousStatus: trip.status,
        newStatus: "awaiting_call",
      },
      ipAddress,
      userAgent,
    });

    return {
      message:
        "Guide selected successfully. You can now initiate a call to discuss trip details.",
      trip: updatedTrip,
      guide: {
        id: guide._id,
        name: guide.name,
        pricePerHour: guide.pricePerHour,
        languages: guide.languages,
        rating: guide.rating,
      },
      nextStep: "initiate_call",
      nextEndpoint: `/api/trips/${tripId}/calls/initiate`,
    };
  }

  /**
   * STEP 4: Initiate call tied to trip
   * This replaces the old /api/calls/initiate endpoint
   */
  async initiateTripCall(tripId, touristId, ipAddress, userAgent) {
    console.log("initiateTripCall called with:", {
      tripId,
      touristId,
      tripIdType: typeof tripId,
    });

    // Fetch trip without populating to avoid CastErrors from invalid nested references
    const trip = await tripRepository.findOne({ _id: tripId });
    if (!trip) {
      throw new Error(ERROR_MESSAGES.TRIP_NOT_FOUND);
    }

    // Verify tourist owns this trip
    const tripTouristId = trip.tourist?._id
      ? trip.tourist._id.toString()
      : trip.tourist.toString();
    if (tripTouristId !== touristId.toString()) {
      throw new Error("You can only initiate calls for your own trips");
    }

    // Verify trip has a selected guide
    if (!trip.selectedGuide) {
      throw new Error("You must select a guide before initiating a call");
    }

    // Validate selectedGuide ID format before querying
    const selectedGuideId = trip.selectedGuide?._id || trip.selectedGuide;
    if (!mongoose.Types.ObjectId.isValid(selectedGuideId)) {
      throw new Error(
        "Trip has an invalid guide ID. Please select a valid guide."
      );
    }

    // Verify trip is in awaiting_call status
    if (trip.status !== "awaiting_call" && trip.status !== "selecting_guide") {
      throw new Error(
        `Cannot initiate call for trip with status: ${trip.status}`
      );
    }

    const guide = await guideRepository.findById(selectedGuideId);
    if (!guide) {
      throw new Error(ERROR_MESSAGES.GUIDE_NOT_FOUND);
    }

    // Extract guide user ID (handle both populated and non-populated)
    const guideUserId = guide.user?._id
      ? guide.user._id.toString()
      : guide.user.toString();

    // Create call session using call service
    const callSession = await callService.createSession(
      touristId,
      guideUserId,
      trip._id
    );
    console.log(
      `[CALL_DEBUG] Initiated call ${callSession._id} for trip ${tripId} (Tourist: ${touristId}, Guide: ${guideUserId})`
    );

    // Add call session to trip and update status
    const callRecord = {
      callId: callSession._id,
      guideId: trip.selectedGuide,
      startedAt: callSession.startedAt,
      createdAt: new Date(),
    };

    await tripRepository.update(tripId, {
      $push: { callSessions: callRecord },
      callId: callSession._id,
      status: "in_call",
    });

    // Log audit
    await logAudit({
      userId: touristId,
      action: "INITIATE_TRIP_CALL",
      resourceType: "trip",
      resourceId: trip._id,
      details: {
        guideId: trip.selectedGuide,
        callId: callRecord.callId,
      },
      ipAddress,
      userAgent,
    });

    return {
      message: "Call initiated successfully",
      callId: callRecord.callId,
      callSession,
      trip: {
        id: trip._id,
        status: trip.status,
      },
      guide: {
        id: guide._id,
        name: guide.name,
      },
    };
  }

  /**
   * STEP 5: End trip call with negotiation results
   * Status change: 'awaiting_call' → 'pending_confirmation'
   */
  async endTripCall(callId, userId, endData, ipAddress, userAgent) {
    const { endReason, summary, negotiatedPrice, agreedToTerms } = endData;

    // Find the call session using call service
    const callSession = await callService.getSessionById(callId);
    if (!callSession) {
      throw new Error("Call session not found");
    }

    // Find trip associated with this call
    const trip = await tripRepository.findOne({
      "callSessions.callId": callId,
    });

    if (!trip) {
      throw new Error("Trip not found for this call");
    }

    // Verify user is participant
    const tripTouristId = trip.tourist?._id
      ? trip.tourist._id.toString()
      : trip.tourist.toString();
    const selectedGuideId = trip.selectedGuide?._id
      ? trip.selectedGuide._id.toString()
      : trip.selectedGuide.toString();
    if (
      tripTouristId !== userId.toString() &&
      selectedGuideId !== userId.toString()
    ) {
      throw new Error("Only call participants can end the call");
    }

    // Update call session in callSessions array
    const updatedCallSessions = trip.callSessions.map((cs) => {
      if (cs.callId.toString() === callId.toString()) {
        return {
          ...cs,
          endedAt: new Date(),
          duration: Math.floor((new Date() - new Date(cs.startedAt)) / 1000),
          summary: summary || "Call completed",
          negotiatedPrice: negotiatedPrice || cs.negotiatedPrice,
        };
      }
      return cs;
    });

    // Prepare trip updates
    const tripUpdates = {
      callSessions: updatedCallSessions,
    };

    // If price was negotiated, update trip
    if (negotiatedPrice) {
      tripUpdates.negotiatedPrice = negotiatedPrice;
    }

    // Change status to pending_confirmation (waiting for guide to accept/reject)
    if (trip.status === "awaiting_call") {
      tripUpdates.status = "pending_confirmation";
    }

    // Update trip
    const updatedTrip = await tripRepository.update(trip._id, tripUpdates);

    // End call session with summary and price
    await callService.endSession(
      callId,
      endReason || "completed",
      summary,
      negotiatedPrice
    );

    // Notify guide that trip is pending their confirmation
    if (trip.selectedGuide) {
      const guide = await guideRepository.findById(trip.selectedGuide);
      if (guide) {
        await notificationService.notifyGuideTripPendingConfirmation(
          guide,
          trip,
          {
            negotiatedPrice,
            summary,
          }
        );
      }
    }

    // Log audit
    await logAudit({
      userId,
      action: "END_TRIP_CALL",
      resourceType: "trip",
      resourceId: trip._id,
      details: {
        callId,
        endReason,
        negotiatedPrice,
        previousStatus: trip.status,
        newStatus: tripUpdates.status,
      },
      ipAddress,
      userAgent,
    });

    return {
      message: "Call ended successfully. Waiting for guide confirmation.",
      trip: updatedTrip,
      callSummary: {
        callId,
        duration: updatedCallSessions.find((cs) => cs.callId === callId)
          ?.duration,
        summary,
        negotiatedPrice,
      },
      nextStep: "awaiting_guide_confirmation",
    };
  }

  /**
   * STEP 6a: Guide accepts trip
   * Status change: 'pending_confirmation' → 'confirmed'
   */
  async guideAcceptTrip(tripId, guideId, ipAddress, userAgent) {
    const trip = await tripRepository.findById(tripId);
    if (!trip) {
      throw new Error(ERROR_MESSAGES.TRIP_NOT_FOUND);
    }

    // Verify guide is the selected guide
    // Note: guideId is the user's ID, trip.selectedGuide.user is the Guide's user reference
    const selectedGuideUserId = trip.selectedGuide?.user?._id
      ? trip.selectedGuide.user._id.toString()
      : trip.selectedGuide?.user?.toString();
    if (
      !trip.selectedGuide ||
      !selectedGuideUserId ||
      selectedGuideUserId !== guideId.toString()
    ) {
      throw new Error(
        "You can only accept trips where you are the selected guide"
      );
    }

    // Check if trip is already confirmed (idempotent behavior)
    if (trip.status === "confirmed") {
      return {
        message: "Trip is already confirmed",
        trip: trip,
      };
    }

    // Verify trip is in pending_confirmation status
    if (trip.status !== "pending_confirmation" && trip.status !== "pending") {
      throw new Error(`Cannot accept trip with status: ${trip.status}`);
    }

    // Update trip status to confirmed
    const updatedTrip = await tripRepository.update(tripId, {
      status: "confirmed",
    });

    // Notify tourist
    const tourist = await userRepository.findById(trip.tourist);
    if (tourist) {
      await notificationService.notifyTouristTripConfirmed(tourist, trip);
    }

    // Log audit
    await logAudit({
      userId: guideId,
      action: AUDIT_ACTIONS.ACCEPT_TRIP,
      resourceType: "trip",
      resourceId: trip._id,
      details: { previousStatus: trip.status, newStatus: "confirmed" },
      ipAddress,
      userAgent,
    });

    return {
      message: SUCCESS_MESSAGES.TRIP_CONFIRMED,
      trip: updatedTrip,
    };
  }

  /**
   * STEP 6b: Guide rejects trip
   * Status change: 'pending_confirmation' → 'rejected'
   */
  async guideRejectTrip(tripId, guideId, reason, ipAddress, userAgent) {
    const trip = await tripRepository.findById(tripId);
    if (!trip) {
      throw new Error(ERROR_MESSAGES.TRIP_NOT_FOUND);
    }

    // Verify guide is the selected guide
    const selectedGuideId = trip.selectedGuide?._id
      ? trip.selectedGuide._id.toString()
      : trip.selectedGuide?.toString();
    if (!trip.selectedGuide || selectedGuideId !== guideId.toString()) {
      throw new Error(
        "You can only reject trips where you are the selected guide"
      );
    }

    // Verify trip is in pending_confirmation status
    if (trip.status !== "pending_confirmation" && trip.status !== "pending") {
      throw new Error(`Cannot reject trip with status: ${trip.status}`);
    }

    // Update trip status to rejected
    const updatedTrip = await tripRepository.update(tripId, {
      status: "rejected",
      cancellationReason: reason || "Guide rejected the trip",
      cancelledBy: "guide",
      cancelledAt: new Date(),
      selectedGuide: null, // Clear selected guide so tourist can select another
    });

    // Notify tourist
    const tourist = await userRepository.findById(trip.tourist);
    if (tourist) {
      await notificationService.notifyTouristTripRejected(
        tourist,
        trip,
        reason
      );
    }

    // Log audit
    await logAudit({
      userId: guideId,
      action: "REJECT_TRIP",
      resourceType: "trip",
      resourceId: trip._id,
      details: {
        previousStatus: trip.status,
        newStatus: "rejected",
        reason,
      },
      ipAddress,
      userAgent,
    });

    return {
      message: "Trip rejected successfully",
      trip: updatedTrip,
    };
  }
}

export default new NewTripFlowService();
