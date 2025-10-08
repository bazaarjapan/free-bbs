import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  buildUnauthorizedResponse,
  verifyBasicAuth,
} from "@/lib/utils/basicAuth";

const PROTECTED_PREFIXES = ["/admin", "/api/posts", "/api/settings", "/api/uploads"];

const isProtectedPath = (pathname: string) =>
  PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix));

export function middleware(request: NextRequest) {
  if (!isProtectedPath(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("authorization");
  const result = verifyBasicAuth(authHeader);

  if (!result.authorized) {
    return buildUnauthorizedResponse();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/posts/:path*", "/api/settings/:path*", "/api/uploads/:path*"],
};
