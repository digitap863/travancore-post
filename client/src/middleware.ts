import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const hostHeader =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const hostname = hostHeader.split(":")[0].toLowerCase();
  const { pathname } = req.nextUrl;

  const isLocal = hostname === "localhost" || hostname === "127.0.0.1";
  const isAdminHost = hostname.startsWith("admin.");

  if (isAdminHost) {
    if (pathname === "/") {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.rewrite(url);
    }

    if (!pathname.startsWith("/admin")) {
      const url = req.nextUrl.clone();
      url.pathname = `/admin${pathname}`;
      return NextResponse.rewrite(url);
    }

    return NextResponse.next();
  }

  // Hide /admin routes on public production domains (keep accessible on localhost)
  if (!isLocal && pathname.startsWith("/admin")) {
    const url = req.nextUrl.clone();
    url.pathname = "/not-found";
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|api/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|txt|xml)$).*)",
  ],
};
