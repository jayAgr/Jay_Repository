import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// React cache shares this result within one request, never between users.
export const requireUser = cache(async () => {
  const supabase = await createClient();
  // Verify with Auth; never trust an unverified cookie or getSession alone.
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return { user, supabase };
});
