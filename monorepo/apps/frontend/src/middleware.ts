/**
 * Middleware - Basic Token Presence Check
 *
 * Architecture Role:
 * - ONLY checks if access token exists (server-side)
 * - Prevents unnecessary page loads for completely unauthenticated users
 * - Does NOT handle email verification or complex auth logic
 * - AuthContext handles all complex authentication logic (client-side)
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { LOGIN_PATH, LOGOUT_PATH } from "@/lib/constants";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("access_token")?.value;

  // Allow login and logout routes without protection
  const isAuthRoute =
    pathname.startsWith(LOGIN_PATH) || pathname.startsWith(LOGOUT_PATH);

  // Only handle completely unauthenticated users (no token at all)
  // Let AuthContext handle complex logic like email verification
  if (!isAuthRoute && !accessToken) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Static assets (images, fonts, etc.)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|otf)$).*)",
  ],
};
