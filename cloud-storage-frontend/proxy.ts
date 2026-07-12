// middleware.ts  ← must be this exact name at project root
import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default auth(function proxy(req) {
    const { pathname } = req.nextUrl;
    const isLoggedIn = !!req.auth;

    // Never block API routes
    if (pathname.startsWith("/api")) return NextResponse.next();

    const publicPaths = ["/", "/login", "/register"];
    const isPublic = publicPaths.includes(pathname);

    if (!isLoggedIn && !isPublic) {
        return NextResponse.redirect(new URL("/login", req.url));
    }
    if (isLoggedIn && (pathname === "/login" || pathname === "/register")) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
});

export const config = {
    matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};