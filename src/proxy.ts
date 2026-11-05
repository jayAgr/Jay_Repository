import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig, sessionCookieOptions } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const { url, key } = supabaseConfig();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookieOptions: sessionCookieOptions(),
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers).forEach(([name, value]) =>
          response.headers.set(name, value),
        );
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;
  const destination =
    !user && path !== "/login"
      ? "/login"
      : user && path === "/login"
        ? "/dashboard"
        : null;
  if (destination) {
    const redirected = NextResponse.redirect(new URL(destination, request.url));
    response.cookies
      .getAll()
      .forEach((cookie) => redirected.cookies.set(cookie));
    redirected.headers.set("Cache-Control", "private, no-store");
    return redirected;
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/opportunities/:path*",
    "/tasks/:path*",
    "/contacts/:path*",
    "/export/:path*",
    "/experiences/:path*",
    "/hours/:path*",
    "/projects/:path*",
    "/milestones/:path*",
    "/courses/:path*",
    "/degree-requirements/:path*",
    "/mcat-plans/:path*",
    "/study-sessions/:path*",
    "/applications/:path*",
    "/reminders/:path*",
    "/calendar/:path*",
    "/timeline/:path*",
    "/analytics/:path*",
    "/files/:path*",
    "/integrations/:path*",
    "/backup/:path*",
  ],
};
