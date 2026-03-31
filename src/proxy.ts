import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    // Role-based Access Control
    if (token.role === "INVENTORY") {
      if (!path.startsWith("/products") && !path.startsWith("/categories")) {
        return NextResponse.redirect(new URL("/products", req.url));
      }
      return NextResponse.next();
    }

    if (token.role === "CASHIER") {
      if (!path.startsWith("/pos")) {
        return NextResponse.redirect(new URL("/pos", req.url));
      }
      return NextResponse.next();
    }

    // Role ADMIN is allowed everywhere
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/products/:path*",
    "/categories/:path*",
    "/users/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/pos/:path*"
  ],
};
