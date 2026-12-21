import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { isAllowed } from "@/lib/rbac";

const PUBLIC_PATHS = [
  "/login",
  "/unauthorized",
  "/manifest.webmanifest",
  "/sw.js",
  "/favicon.ico",
];

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/api/auth")) return true;
  if (pathname.startsWith("/api/health")) return true;
  if (pathname.startsWith("/icons/")) return true;
  if (pathname.startsWith("/_next/")) return true;
  return false;
}

export const proxy = auth((request) => {
  const { pathname } = request.nextUrl;
  const session = request.auth;
  const email = session?.user?.email;

  if (isPublicPath(pathname)) {
    if (pathname === "/login" && email && isAllowed(email)) {
      return NextResponse.redirect(new URL("/", request.nextUrl));
    }
    if (pathname === "/login" && email && !isAllowed(email)) {
      return NextResponse.redirect(new URL("/unauthorized", request.nextUrl));
    }
    if (pathname === "/unauthorized" && email && isAllowed(email)) {
      return NextResponse.redirect(new URL("/", request.nextUrl));
    }
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
    }
    const login = new URL("/login", request.nextUrl);
    login.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(login);
  }

  if (!isAllowed(email)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    return NextResponse.redirect(new URL("/unauthorized", request.nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
