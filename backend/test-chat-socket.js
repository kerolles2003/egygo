/**
 * Socket.io Chat Testing Script
 *
 * Tests real-time chat between Tourist and Guide
 *
 * Usage:
 * 1. Update tokens and trip ID below
 * 2. Run: node test-chat-socket.js
 * 3. Watch console for real-time messages
 * 4. Press Ctrl+C to exit
 */

const io = require("socket.io-client");

// ====== CONFIGURATION ======
// Update these values with your actual data
const BACKEND_URL = "http://localhost:5001";
const TOURIST_TOKEN = "YOUR_TOURIST_JWT_TOKEN"; // Get from login response
const GUIDE_TOKEN = "YOUR_GUIDE_JWT_TOKEN"; // Get from login response
const TRIP_ID = "YOUR_TRIP_ID"; // Trip with guide selected

// ====== COLOR CODES FOR CONSOLE ======
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  green: "\x1b[32m",
  blue: "\x1b[34m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
};

const log = {
  tourist: (msg) =>
    console.log(`${colors.blue}[TOURIST]${colors.reset} ${msg}`),
  guide: (msg) => console.log(`${colors.green}[GUIDE]${colors.reset} ${msg}`),
  message: (msg) => console.log(`${colors.cyan}💬 ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.yellow}ℹ️  ${msg}${colors.reset}`),
};

// ====== VALIDATION ======
if (
  TOURIST_TOKEN === "YOUR_TOURIST_JWT_TOKEN" ||
  GUIDE_TOKEN === "YOUR_GUIDE_JWT_TOKEN" ||
  TRIP_ID === "YOUR_TRIP_ID"
) {
  console.error(
    "\n❌ ERROR: Please update the configuration at the top of this file!"
  );
  console.log("\nSteps:");
  console.log("1. Login as Tourist via Postman to get TOURIST_TOKEN");
  console.log("2. Login as Guide via Postman to get GUIDE_TOKEN");
  console.log("3. Create a trip and select a guide to get TRIP_ID");
  console.log("4. Update the tokens and trip ID in this file\n");
  process.exit(1);
}

// ====== TOURIST SOCKET ======
log.info("Connecting Tourist socket...");
const touristSocket = io(BACKEND_URL, {
  auth: { token: TOURIST_TOKEN },
  transports: ["websocket", "polling"],
});

let touristJoined = false;

touristSocket.on("connect", () => {
  log.tourist(`Connected with socket ID: ${touristSocket.id}`);

  // Join trip chat
  log.tourist(`Joining trip chat: ${TRIP_ID}`);
  touristSocket.emit("join_trip_chat", { tripId: TRIP_ID });
});

touristSocket.on("joined_chat", (data) => {
  log.success(`Tourist joined chat successfully`);
  console.log("   ", data);
  touristJoined = true;

  // Send first message after 2 seconds
  setTimeout(() => {
    const message =
      "Hello! I'm looking forward to exploring Egypt with you. What should I bring?";
    log.tourist(`Sending message: "${message}"`);
    touristSocket.emit("send_message", {
      tripId: TRIP_ID,
      message: message,
    });
  }, 2000);
});

touristSocket.on("new_message", (data) => {
  const senderRole = data.sender?.role || "unknown";
  const senderIcon = senderRole === "tourist" ? "👤" : "🎒";
  log.message(`${senderIcon} [${senderRole.toUpperCase()}]: ${data.message}`);
  console.log("   Timestamp:", new Date(data.createdAt).toLocaleString());
});

touristSocket.on("chat_error", (error) => {
  log.error(`Tourist chat error: ${error.error || JSON.stringify(error)}`);
  console.log("   Event:", error.event);
});

touristSocket.on("left_chat", (data) => {
  log.tourist("Left chat room");
  console.log("   ", data);
});

touristSocket.on("disconnect", (reason) => {
  log.tourist(`Disconnected: ${reason}`);
});

touristSocket.on("connect_error", (error) => {
  log.error(`Tourist connection error: ${error.message}`);
});

// ====== GUIDE SOCKET ======
log.info("Connecting Guide socket...");
const guideSocket = io(BACKEND_URL, {
  auth: { token: GUIDE_TOKEN },
  transports: ["websocket", "polling"],
});

let guideJoined = false;

guideSocket.on("connect", () => {
  log.guide(`Connected with socket ID: ${guideSocket.id}`);

  // Join trip chat
  log.guide(`Joining trip chat: ${TRIP_ID}`);
  guideSocket.emit("join_trip_chat", { tripId: TRIP_ID });
});

guideSocket.on("joined_chat", (data) => {
  log.success(`Guide joined chat successfully`);
  console.log("   ", data);
  guideJoined = true;

  // Send first message after 3 seconds
  setTimeout(() => {
    const message =
      "Welcome! I'm excited to be your guide. Bring comfortable shoes, sunscreen, and a camera. We'll have an amazing time!";
    log.guide(`Sending message: "${message}"`);
    guideSocket.emit("send_message", {
      tripId: TRIP_ID,
      message: message,
    });
  }, 3000);

  // Send second message after 8 seconds
  setTimeout(() => {
    const message =
      "Also, I recommend bringing a hat and plenty of water. The weather can be quite hot!";
    log.guide(`Sending message: "${message}"`);
    guideSocket.emit("send_message", {
      tripId: TRIP_ID,
      message: message,
    });
  }, 8000);
});

guideSocket.on("new_message", (data) => {
  const senderRole = data.sender?.role || "unknown";
  const senderIcon = senderRole === "tourist" ? "👤" : "🎒";
  log.message(`${senderIcon} [${senderRole.toUpperCase()}]: ${data.message}`);
  console.log("   Timestamp:", new Date(data.createdAt).toLocaleString());
});

guideSocket.on("chat_error", (error) => {
  log.error(`Guide chat error: ${error.error || JSON.stringify(error)}`);
  console.log("   Event:", error.event);
});

guideSocket.on("left_chat", (data) => {
  log.guide("Left chat room");
  console.log("   ", data);
});

guideSocket.on("disconnect", (reason) => {
  log.guide(`Disconnected: ${reason}`);
});

guideSocket.on("connect_error", (error) => {
  log.error(`Guide connection error: ${error.message}`);
});

// ====== INTERACTIVE COMMANDS ======
const readline = require("readline");
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "> ",
});

console.log("\n" + "=".repeat(60));
log.info("Chat Test Running...");
console.log("=".repeat(60));
console.log("\nCommands:");
console.log("  t: <message>  - Send message as Tourist");
console.log("  g: <message>  - Send message as Guide");
console.log("  lt            - Tourist leave chat");
console.log("  lg            - Guide leave chat");
console.log("  jt            - Tourist rejoin chat");
console.log("  jg            - Guide rejoin chat");
console.log("  status        - Show connection status");
console.log("  exit          - Disconnect and exit");
console.log('\nPress Ctrl+C or type "exit" to quit\n');

rl.prompt();

rl.on("line", (line) => {
  const input = line.trim();

  if (input === "exit") {
    cleanup();
    return;
  }

  if (input === "status") {
    console.log("\nConnection Status:");
    console.log(
      `  Tourist: ${
        touristSocket.connected ? "🟢 Connected" : "🔴 Disconnected"
      } (Joined: ${touristJoined})`
    );
    console.log(
      `  Guide:   ${
        guideSocket.connected ? "🟢 Connected" : "🔴 Disconnected"
      } (Joined: ${guideJoined})`
    );
    console.log();
    rl.prompt();
    return;
  }

  if (input.startsWith("t:")) {
    const message = input.substring(2).trim();
    if (message && touristSocket.connected) {
      touristSocket.emit("send_message", { tripId: TRIP_ID, message });
      log.tourist(`Sent: "${message}"`);
    } else {
      log.error("Tourist not connected or empty message");
    }
  } else if (input.startsWith("g:")) {
    const message = input.substring(2).trim();
    if (message && guideSocket.connected) {
      guideSocket.emit("send_message", { tripId: TRIP_ID, message });
      log.guide(`Sent: "${message}"`);
    } else {
      log.error("Guide not connected or empty message");
    }
  } else if (input === "lt") {
    if (touristSocket.connected) {
      touristSocket.emit("leave_trip_chat", { tripId: TRIP_ID });
      touristJoined = false;
      log.tourist("Leaving chat...");
    }
  } else if (input === "lg") {
    if (guideSocket.connected) {
      guideSocket.emit("leave_trip_chat", { tripId: TRIP_ID });
      guideJoined = false;
      log.guide("Leaving chat...");
    }
  } else if (input === "jt") {
    if (touristSocket.connected) {
      touristSocket.emit("join_trip_chat", { tripId: TRIP_ID });
      log.tourist("Rejoining chat...");
    }
  } else if (input === "jg") {
    if (guideSocket.connected) {
      guideSocket.emit("join_trip_chat", { tripId: TRIP_ID });
      log.guide("Rejoining chat...");
    }
  } else if (input) {
    log.error('Unknown command. Type "exit" to quit or see commands above.');
  }

  rl.prompt();
});

// ====== CLEANUP ======
function cleanup() {
  console.log("\n" + "=".repeat(60));
  log.info("Shutting down...");

  if (touristSocket.connected) {
    log.tourist("Disconnecting...");
    touristSocket.disconnect();
  }

  if (guideSocket.connected) {
    log.guide("Disconnecting...");
    guideSocket.disconnect();
  }

  console.log("=".repeat(60));
  log.success("Goodbye!");

  rl.close();
  process.exit(0);
}

process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

// ====== AUTO-DISCONNECT AFTER 5 MINUTES ======
setTimeout(() => {
  log.info("Auto-disconnecting after 5 minutes of testing...");
  cleanup();
}, 5 * 60 * 1000);
