import { createClient } from "@aws-amplifygen3/backend-client-js";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { cookies } from "next/headers";

export function backendEnv() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error("Amplify backend environment is not configured.");
  }
  return { url, key };
}

export async function serverUser() {
  const { url, key } = backendEnv();
  const auth = createServerAuth({
    baseUrl: `${url}/auth`,
    publishableKey: key,
    cookies: await cookies(),
  });
  const { data } = await auth.getSession();
  return data.session?.user ?? null;
}

export async function userClient(token?: string | null) {
  const { url, key } = backendEnv();
  if (token) {
    return createClient(url, key, { webTokenProvider: async () => token });
  }
  const cookieStore = await cookies();
  const auth = createServerAuth({
    baseUrl: `${url}/auth`,
    publishableKey: key,
    cookies: cookieStore,
  });
  const session = await auth.getSession();
  const access = session.data.session?.access_token;
  if (!access) return null;
  return createClient(url, key, { webTokenProvider: async () => access });
}

export function adminClient() {
  const { url } = backendEnv();
  return createClient(url, { awsCredentialsProvider: async () => ({}) as never });
}
