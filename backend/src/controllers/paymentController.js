import Stripe from "stripe";
import Trip from "../models/Trip.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import { HTTP_STATUS } from "../utils/constants.js";
import { TRIP_STATES, validateTransition } from "../utils/tripStateMachine.js";
import { emitTripStatusUpdate } from "../sockets/tripSocketEmitter.js";

// Initialize Stripe with secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

/**
 * POST /api/tourist/trips/:tripId/create-checkout-session
 * Create a Stripe Checkout Session for trip payment
 *
 * Security:
 * - Tourist must be authenticated and own the trip
 * - Amount is calculated server-side from trip.negotiatedPrice
 * - Idempotent: reuses existing valid sessions
 */
export const createCheckoutSessionForTrip = asyncHandler(async (req, res) => {
  const { tripId } = req.params;
  const touristId = req.userId;

  console.log(
    `[PAYMENT_DEBUG] Creating checkout session for trip ${tripId}, tourist ${touristId}`
  );

  // Load trip with populated guide and tourist data
  const trip = await Trip.findById(tripId)
    .populate("selectedGuide", "name user")
    .populate("tourist", "name email");

  if (!trip) {
    console.log(`[PAYMENT_DEBUG] Trip ${tripId} not found`);
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      message: "Trip not found",
    });
  }

  // Verify tourist ownership
  if (trip.tourist._id.toString() !== touristId.toString()) {
    console.log(
      `[PAYMENT_DEBUG] Tourist ${touristId} does not own trip ${tripId}`
    );
    return res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      message: "You can only create payment sessions for your own trips",
    });
  }

  // Verify trip status
  if (trip.status !== "awaiting_payment") {
    console.log(
      `[PAYMENT_DEBUG] Trip ${tripId} has invalid status: ${trip.status}`
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `Cannot create payment session. Trip status is ${trip.status}. Expected awaiting_payment.`,
    });
  }

  // Verify payment status
  if (trip.paymentStatus === "paid") {
    console.log(`[PAYMENT_DEBUG] Trip ${tripId} is already paid`);
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: "Trip is already paid",
    });
  }

  if (!["pending", "unpaid"].includes(trip.paymentStatus)) {
    console.log(
      `[PAYMENT_DEBUG] Trip ${tripId} has invalid payment status: ${trip.paymentStatus}`
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `Cannot create payment session. Payment status is ${trip.paymentStatus}.`,
    });
  }

  // Check for existing valid session (idempotency)
  if (trip.stripeSessionId) {
    try {
      const existingSession = await stripe.checkout.sessions.retrieve(
        trip.stripeSessionId
      );

      // If session is still valid (not expired and not completed), reuse it
      if (existingSession.status === "open" && existingSession.url) {
        console.log(
          `[PAYMENT_DEBUG] Reusing existing session ${trip.stripeSessionId} for trip ${tripId}`
        );
        return res.status(HTTP_STATUS.OK).json({
          success: true,
          message: "Checkout session already exists",
          data: {
            checkoutUrl: existingSession.url,
            sessionId: existingSession.id,
          },
        });
      }

      console.log(
        `[PAYMENT_DEBUG] Existing session ${trip.stripeSessionId} is ${existingSession.status}, creating new session`
      );
    } catch (error) {
      // Session doesn't exist or error retrieving it, create new one
      console.log(
        `[PAYMENT_DEBUG] Error retrieving session ${trip.stripeSessionId}:`,
        error.message
      );
    }
  }

  // Validate and calculate amount server-side (NEVER trust client)
  const negotiatedPrice = Number(trip.negotiatedPrice);
  if (!negotiatedPrice || negotiatedPrice <= 0) {
    console.log(
      `[PAYMENT_DEBUG] Invalid negotiated price for trip ${tripId}: ${trip.negotiatedPrice}`
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: "Trip does not have a valid negotiated price",
    });
  }

  // Convert to minor currency units (cents for USD/EUR, etc.)
  const amount = Math.round(negotiatedPrice * 100);
  const currency = trip.currency || process.env.CURRENCY || "usd";

  console.log(
    `[PAYMENT_DEBUG] Creating Stripe session: amount=${amount} ${currency}, tripId=${tripId}`
  );

  try {
    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
              name: `Tour Guide Service - Trip ${tripId.substring(0, 8)}`,
              description: `Guided tour starting ${new Date(
                trip.startAt
              ).toLocaleDateString()}`,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        tripId: tripId.toString(),
        touristId: touristId.toString(),
        guideId: trip.selectedGuide?._id?.toString() || "",
      },
      success_url: (
        process.env.STRIPE_SUCCESS_URL ||
        `${process.env.FRONTEND_URL}/trips/{tripId}/payment/success?session_id={CHECKOUT_SESSION_ID}`
      ).replace("{tripId}", tripId),
      cancel_url: (
        process.env.STRIPE_CANCEL_URL ||
        `${process.env.FRONTEND_URL}/trips/{tripId}/payment/cancel`
      ).replace("{tripId}", tripId),
      customer_email: trip.tourist.email,
    });

    console.log(
      `[PAYMENT_DEBUG] Stripe session created: ${session.id}, url: ${session.url}`
    );

    // Save session ID to trip for idempotency and tracking
    trip.stripeSessionId = session.id;
    trip.paymentStatus = "pending";
    await trip.save();

    console.log(`[PAYMENT_DEBUG] Saved session ID to trip ${tripId}`);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: "Checkout session created successfully",
      data: {
        checkoutUrl: session.url,
        sessionId: session.id,
      },
    });
  } catch (error) {
    console.error(
      `[PAYMENT_DEBUG] Error creating Stripe session for trip ${tripId}:`,
      error
    );
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Failed to create payment session",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

/**
 * POST /webhook/stripe
 * Handle Stripe webhook events (payment confirmation)
 *
 * Security:
 * - Verifies webhook signature using STRIPE_WEBHOOK_SECRET
 * - Idempotent: safe to call multiple times
 *
 * Events handled:
 * - checkout.session.completed: Payment successful, confirm trip
 */
export const stripeWebhookHandler = asyncHandler(async (req, res) => {
  const sig = req.headers["stripe-signature"];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("[PAYMENT_DEBUG] STRIPE_WEBHOOK_SECRET is not configured");
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: "Webhook secret not configured",
    });
  }

  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    console.log(
      `[PAYMENT_DEBUG] Webhook received: ${event.type}, id: ${event.id}`
    );
  } catch (err) {
    console.error(
      `[PAYMENT_DEBUG] Webhook signature verification failed:`,
      err.message
    );
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `Webhook signature verification failed: ${err.message}`,
    });
  }

  // Handle checkout.session.completed event
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { tripId, touristId, guideId } = session.metadata;

    console.log(
      `[PAYMENT_DEBUG] Processing checkout.session.completed for trip ${tripId}`
    );
    console.log(
      `[PAYMENT_DEBUG] Session ID: ${session.id}, Payment Intent: ${session.payment_intent}`
    );

    if (!tripId) {
      console.error("[PAYMENT_DEBUG] No tripId in session metadata");
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: "Missing tripId in session metadata",
      });
    }

    try {
      // Load trip
      const trip = await Trip.findById(tripId);
      if (!trip) {
        console.error(`[PAYMENT_DEBUG] Trip ${tripId} not found`);
        return res.status(HTTP_STATUS.NOT_FOUND).json({
          success: false,
          message: "Trip not found",
        });
      }

      // Idempotency check: if already paid, skip update
      if (trip.paymentStatus === "paid") {
        console.log(
          `[PAYMENT_DEBUG] Trip ${tripId} is already marked as paid (idempotent webhook)`
        );
        return res.status(HTTP_STATUS.OK).json({
          success: true,
          message: "Payment already processed",
        });
      }

      // Validate
      validateTransition(trip.status, TRIP_STATES.CONFIRMED);

      // Atomic Update
      const updateResult = await Trip.updateOne(
        { _id: tripId, status: trip.status },
        {
          status: TRIP_STATES.CONFIRMED,
          paymentStatus: "paid",
          stripePaymentIntentId: session.payment_intent,
        }
      );

      if (updateResult.modifiedCount === 0) {
        console.warn(
          `[PAYMENT] Trip ${tripId} status changed during payment processing (race condition)`
        );
        // We still return 200 to Stripe, but log error
        return res.status(HTTP_STATUS.OK).json({
          success: true,
          message:
            "Payment processed but status update skipped due to race condition",
        });
      }

      console.log(
        `[PAYMENT_DEBUG] Trip ${tripId} confirmed. Payment Intent: ${session.payment_intent}`
      );

      // Fetch updated trip and emit status change (NON-BLOCKING)
      const updatedTrip = await Trip.findById(tripId);
      if (updatedTrip) {
        emitTripStatusUpdate(updatedTrip);
      }

      return res.status(HTTP_STATUS.OK).json({
        success: true,
        message: "Payment processed successfully",
      });
    } catch (error) {
      console.error(
        `[PAYMENT_DEBUG] Error processing payment for trip ${tripId}:`,
        error
      );
      return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: "Error processing payment",
        error:
          process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  // Handle payment_intent.succeeded event (optional, additional confirmation)
  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    console.log(
      `[PAYMENT_DEBUG] Payment intent succeeded: ${paymentIntent.id}`
    );
    // Additional logging or processing if needed
  }

  // Return 200 for all events (even unhandled ones) to acknowledge receipt
  return res.status(HTTP_STATUS.OK).json({ received: true });
});
