/**
 * Integration Test: Stripe Webhook Handler
 *
 * This script simulates a Stripe webhook event to test the complete flow:
 * 1. Create a test trip
 * 2. Simulate checkout.session.completed webhook
 * 3. Verify trip status changes to confirmed
 * 4. Verify payment status changes to paid
 *
 * Usage: node verify-webhook-flow.js
 */

import dotenv from "dotenv";
import mongoose from "mongoose";
import Stripe from "stripe";
import fetch from "node-fetch";

dotenv.config();

const BACKEND_URL = process.env.BASE_URL || "http://localhost:5001";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

console.log("🧪 Testing Stripe Webhook Flow\n");
console.log("=".repeat(60));

async function testWebhookFlow() {
  try {
    // Connect to MongoDB
    console.log("\n1️⃣  Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("   ✅ Connected to database");

    // Import Trip model
    const Trip = (await import("./src/models/Trip.js")).default;

    // Find a test trip or create mock data
    console.log("\n2️⃣  Finding test trip...");
    let trip = await Trip.findOne({
      status: "pending",
      paymentStatus: "unpaid",
    });

    if (!trip) {
      console.log("   ⚠️  No pending/unpaid trip found");
      console.log(
        "   💡 Create a trip first through the API or use existing trip ID"
      );

      // List some trips for reference
      const trips = await Trip.find()
        .limit(5)
        .select("_id status paymentStatus negotiatedPrice");
      console.log("\n   Available trips:");
      trips.forEach((t) => {
        console.log(
          `      - ${t._id}: ${t.status}/${t.paymentStatus} ($${
            t.negotiatedPrice?.total || 0
          })`
        );
      });

      process.exit(0);
    }

    console.log(`   ✅ Found trip: ${trip._id}`);
    console.log(`      Status: ${trip.status}`);
    console.log(`      Payment: ${trip.paymentStatus}`);
    console.log(`      Amount: $${trip.negotiatedPrice?.total || 0}`);

    // Create a mock webhook payload
    console.log("\n3️⃣  Creating mock webhook event...");
    const mockSession = {
      id: "cs_test_" + Date.now(),
      object: "checkout.session",
      payment_intent: "pi_test_" + Date.now(),
      payment_status: "paid",
      metadata: {
        tripId: trip._id.toString(),
        touristId: trip.tourist.toString(),
        guideId: trip.selectedGuide ? trip.selectedGuide.toString() : null,
      },
    };

    const webhookEvent = {
      id: "evt_test_" + Date.now(),
      type: "checkout.session.completed",
      data: {
        object: mockSession,
      },
    };

    console.log("   ✅ Mock event created");

    // Generate webhook signature (for testing)
    console.log("\n4️⃣  Simulating webhook signature...");
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    const payload = JSON.stringify(webhookEvent);
    const signature = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: webhookSecret,
    });

    console.log("   ✅ Signature generated");

    // Send webhook request
    console.log("\n5️⃣  Sending webhook to server...");
    console.log(`      POST ${BACKEND_URL}/webhook/stripe`);

    const response = await fetch(`${BACKEND_URL}/webhook/stripe`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "stripe-signature": signature,
      },
      body: payload,
    });

    const responseText = await response.text();
    console.log(`   📥 Response: ${response.status} ${response.statusText}`);

    if (response.ok) {
      console.log("   ✅ Webhook processed successfully");
    } else {
      console.log("   ❌ Webhook processing failed");
      console.log("   Response:", responseText);
    }

    // Verify trip status changed
    console.log("\n6️⃣  Verifying trip status...");
    const updatedTrip = await Trip.findById(trip._id);

    console.log(`   Status: ${trip.status} → ${updatedTrip.status}`);
    console.log(
      `   Payment: ${trip.paymentStatus} → ${updatedTrip.paymentStatus}`
    );
    console.log(
      `   Payment Intent: ${updatedTrip.stripePaymentIntentId || "none"}`
    );

    if (
      updatedTrip.status === "confirmed" &&
      updatedTrip.paymentStatus === "paid"
    ) {
      console.log("\n   ✅ SUCCESS! Trip status updated correctly");
    } else {
      console.log("\n   ❌ FAILED! Trip status not updated");
      console.log("      Expected: confirmed/paid");
      console.log(
        `      Got: ${updatedTrip.status}/${updatedTrip.paymentStatus}`
      );
    }

    console.log("\n" + "=".repeat(60));
    console.log("✅ Test completed\n");
  } catch (error) {
    console.error("\n❌ Test failed:", error.message);
    if (error.stack) {
      console.error("\nStack trace:", error.stack);
    }
  } finally {
    await mongoose.disconnect();
    console.log("   Database disconnected");
  }
}

// Run test
testWebhookFlow();
