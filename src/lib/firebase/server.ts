import "server-only";

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

import { requireEnv } from "@/lib/env";

// Admin SDK client. Server only: never import this file from a client
// component. The Admin SDK bypasses Firestore security rules, which deny
// all client access (see firestore.rules), so this is the only way in.

const APP_NAME = "contact-server";

/**
 * Vercel and .env files often store the PEM key with literal "\n"
 * sequences (and sometimes wrapped in quotes). Turn it back into a real
 * multi-line PEM block so the credential parses.
 */
export function normalizePrivateKey(raw: string): string {
  let key = raw.trim();
  if (
    (key.startsWith('"') && key.endsWith('"')) ||
    (key.startsWith("'") && key.endsWith("'"))
  ) {
    key = key.slice(1, -1);
  }
  return key.replace(/\\n/g, "\n");
}

export function getServiceFirestore(): Firestore {
  const existing = getApps().find((app) => app.name === APP_NAME);
  const app =
    existing ??
    initializeApp(
      {
        credential: cert({
          projectId: requireEnv("FIREBASE_PROJECT_ID").trim(),
          clientEmail: requireEnv("FIREBASE_CLIENT_EMAIL").trim(),
          privateKey: normalizePrivateKey(requireEnv("FIREBASE_PRIVATE_KEY")),
        }),
      },
      APP_NAME,
    );
  return getFirestore(app);
}
