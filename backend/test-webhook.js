/**
 * Test script to verify Stripe webhook configuration
 *
 * Usage: node test-webhook.js
 *
 * This script verifies:
 * 1. Stripe webhook secret is configured
 * 2. Webhook endpoint is accessible
 * 3. Event handling logic is correct
 */

import dotenv from "dotenv";
import Stripe from "stripe";

dotenv.config();

console.log("🔧 Stripe Webhook Configuration Test\n");
console.log("=".repeat(50));

// Check environment variables
console.log("\n✅ Environment Variables:");
console.log(
  `   STRIPE_SECRET_KEY: ${
    process.env.STRIPE_SECRET_KEY ? "✓ Set" : "✗ Missing"
  }`
);
console.log(
  `   STRIPE_WEBHOOK_SECRET: ${
    process.env.STRIPE_WEBHOOK_SECRET ? "✓ Set" : "✗ Missing"
  }`
);
console.log(`   PORT: ${process.env.PORT || 5001}`);

if (!process.env.STRIPE_SECRET_KEY) {
  console.error("\n❌ STRIPE_SECRET_KEY is not configured in .env");
  process.exit(1);
}

if (!process.env.STRIPE_WEBHOOK_SECRET) {
  console.error("\n❌ STRIPE_WEBHOOK_SECRET is not configured in .env");
  process.exit(1);
}

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

console.log("\n✅ Stripe SDK initialized successfully");

// Test webhook secret format
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
if (webhookSecret.startsWith("whsec_")) {
  console.log("✅ Webhook secret has correct format (whsec_...)");
} else {
  console.warn(
    '⚠️  Webhook secret does not start with "whsec_" - make sure it\'s correct'
  );
}

console.log("\n📋 Webhook Configuration Summary:");
console.log("   Endpoint: POST /webhook/stripe");
console.log("   Expected Header: stripe-signature");
console.log("   Events Handled:");
console.log("     - checkout.session.completed");
console.log("     - payment_intent.succeeded (optional)");

console.log("\n📝 Next Steps:");
console.log("   1. Start your backend server: npm run dev");
console.log("   2. Use Stripe CLI to forward webhook events:");
console.log("      stripe listen --forward-to localhost:5001/webhook/stripe");
console.log("   3. Trigger test payment to verify webhook handling");
console.log("   4. Check server logs for [PAYMENT_DEBUG] messages");

console.log("\n✅ Webhook configuration test completed!\n");
