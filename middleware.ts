import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { verifyTokenEdge } from "@/lib/jwt-edge"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // FIX CORS: Phải dùng origin cụ thể khi có credentials
  if (pathname.startsWith("/api/")) {
    // Handle preflight OPTIONS request
    if (request.method === "OPTIONS") {
      return new NextResponse(null, {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": request.headers.get("origin") || "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, PATCH, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Max-Age": "86400",
        },
      })
    }

    const response = NextResponse.next()
    const origin = request.headers.get("origin")
    
    // CRITICAL: Không dùng "*" khi có credentials
    response.headers.set("Access-Control-Allow-Origin", origin || "*")
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS")
    response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization")
    response.headers.set("Access-Control-Allow-Credentials", "true")
    
    return response
  }

  // Protected routes
  const protectedRoutes = ["/bookings", "/profile", "/admin"]
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))

  if (isProtectedRoute) {
    const accessToken = request.cookies.get("accessToken")?.value

    console.log("Middleware check:", {
      pathname,
      hasToken: !!accessToken,
      tokenValue: accessToken ? `${accessToken.substring(0, 20)}...` : "none"
    })

    if (!accessToken) {
      console.log("No access token, redirecting to login")
      const url = new URL("/login", request.url)
      url.searchParams.set("from", pathname)
      return NextResponse.redirect(url)
    }

    // Use Edge-compatible verification
    const decoded = await verifyTokenEdge(accessToken)
    if (!decoded) {
      console.log("Invalid token, redirecting to login")
      const url = new URL("/login", request.url)
      url.searchParams.set("from", pathname)
      return NextResponse.redirect(url)
    }

    console.log("Token valid:", decoded)

    // Check admin routes
    if (pathname.startsWith("/admin") && decoded.role !== "ADMIN") {
      console.log("Not admin, redirecting to home")
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  // Redirect to home if already logged in and trying to access auth pages
  const authPages = ["/login", "/register"]
  if (authPages.includes(pathname)) {
    const accessToken = request.cookies.get("accessToken")?.value
    if (accessToken) {
      const decoded = await verifyTokenEdge(accessToken)
      if (decoded) {
        console.log("Already logged in, redirecting to home")
        return NextResponse.redirect(new URL("/", request.url))
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/api/:path*",
    "/bookings/:path*",
    "/profile/:path*",
    "/admin/:path*",
    "/login",
    "/register",
  ],
}