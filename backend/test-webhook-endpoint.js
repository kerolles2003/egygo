/**
 * Quick test script to verify /webhook/stripe endpoint is accessible
 * Run this while the backend server is running
 */

import fetch from "node-fetch";

const TEST_URL = "http://localhost:5001/webhook/stripe";

async function testWebhookEndpoint() {
  console.log("🧪 Testing Stripe webhook endpoint...\n");

  try {
    console.log(`📍 URL: ${TEST_URL}`);
    console.log("📤 Sending test POST request...\n");

    const response = await fetch(TEST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "stripe-signature": "test_signature_will_fail",
      },
      body: JSON.stringify({ test: true }),
    });

    const status = response.status;
    const data = await response.json();

    console.log(`✅ Endpoint is reachable!`);
    console.log(`📊 Status: ${status}`);
    console.log(`📄 Response:`, JSON.stringify(data, null, 2));

    if (status === 400 && data.message?.includes("signature")) {
      console.log(
        "\n✅ EXPECTED: Signature verification failed (this is correct behavior)"
      );
      console.log("✅ The webhook endpoint is working properly!");
      console.log("✅ Check backend logs for [STRIPE_WEBHOOK_HIT] message");
    } else {
      console.log(
        "\n⚠️  Unexpected response. Expected 400 with signature error."
      );
    }
  } catch (error) {
    console.error("❌ Error testing endpoint:", error.message);
    console.error("\n💡 Make sure the backend server is running on port 5001");
    console.error("   Run: npm run dev");
  }
}

testWebhookEndpoint();
