"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfig, sessionCookieOptions } from "./config";
import type { Database } from "./database.types";

export function createClient() {
  const { url, key } = supabaseConfig();
  return createBrowserClient<Database>(url, key, {
    cookieOptions: sessionCookieOptions(),
  });
}
