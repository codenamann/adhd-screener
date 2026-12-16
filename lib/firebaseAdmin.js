import admin from "firebase-admin";

/**
 * Check whether all required Firebase Admin environment variables are present.
 * @returns {{ ok: boolean, missing: string[] }}
 */
export function checkFirebaseEnv() {
  const required = [
    "FIREBASE_PROJECT_ID",
    "FIREBASE_CLIENT_EMAIL",
    "FIREBASE_PRIVATE_KEY",
  ];
  const missing = required.filter((key) => !process.env[key]?.trim());
  return { ok: missing.length === 0, missing };
}

/**
 * Initialize and return the singleton Firebase Admin Firestore instance.
 * Strictly server-side only; never import in client components.
 */
export function getAdminFirestore() {
  const envCheck = checkFirebaseEnv();
  if (!envCheck.ok) {
    throw new Error(
      `Missing Firebase Admin environment variables: ${envCheck.missing.join(", ")}. Please configure .env.local.`
    );
  }

  if (!admin.apps.length) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID.trim(),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL.trim(),
        privateKey,
      }),
    });
  }

  return admin.firestore();
}

export const FieldValue = admin.firestore.FieldValue;
export const Timestamp = admin.firestore.Timestamp;

