export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Set the Supabase public connection variables in .env.local.",
    );
  }
  return { url, key };
}

export function sessionCookieOptions() {
  const { url } = supabaseConfig();
  return {
    sameSite: "lax" as const,
    secure:
      process.env.NODE_ENV === "production" &&
      new URL(url).protocol === "https:",
  };
}
