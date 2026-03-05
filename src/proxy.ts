import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  const res = NextResponse.next();

  if (!isLoggedIn) {
    const hasGuestId = req.cookies.has("guest_id");
    if (!hasGuestId) {
      res.cookies.set("guest_id", `guest_${crypto.randomUUID()}`, {
        maxAge: 60 * 60 * 24 * 7,
      });
    }
  }

  // Redirect logged-in users from landing to dashboard
  if (isLoggedIn && pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  return res;
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
