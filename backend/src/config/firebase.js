import admin from "firebase-admin";

/**
 * Firebase Admin is configured ONLY from the FIREBASE_SERVICE_ACCOUNT env var,
 * holding the service-account JSON either as raw JSON or base64-encoded.
 * If it is missing or invalid, the app still starts with push notifications disabled.
 */
const parseServiceAccount = (value) => {
  const trimmed = value.trim();
  const json = trimmed.startsWith("{")
    ? trimmed
    : Buffer.from(trimmed, "base64").toString("utf8");
  return JSON.parse(json);
};

export let firebaseEnabled = false;

if (process.env.FIREBASE_SERVICE_ACCOUNT) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(parseServiceAccount(process.env.FIREBASE_SERVICE_ACCOUNT)),
    });
    firebaseEnabled = true;
  } catch (error) {
    console.warn(`Warning: FIREBASE_SERVICE_ACCOUNT is invalid (${error.message}); push notifications are disabled.`);
  }
} else {
  console.warn("Warning: FIREBASE_SERVICE_ACCOUNT is not set; push notifications are disabled.");
}

export default admin;
