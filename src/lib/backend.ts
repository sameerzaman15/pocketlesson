"use client";

import { createClient } from "@aws-amplifygen3/backend-client-js";

let client: ReturnType<typeof createClient> | undefined;

export function backend() {
  if (!client) {
    const url = process.env.AMPLIFY_BACKEND_URL;
    const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
    if (!url || !key) {
      throw new Error(
        "Amplify backend is not configured. Start with aws amplifygen3 local run, or deploy so AMPLIFY_BACKEND_URL is set.",
      );
    }
    client = createClient(url, key, { auth: { sessionStore: "cookie" } });
  }
  return client;
}

export function backendConfigured() {
  return Boolean(
    process.env.AMPLIFY_BACKEND_URL && process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY,
  );
}
