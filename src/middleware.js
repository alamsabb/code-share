import { NextResponse } from "next/server";

// This middleware is no longer needed for Socket.IO
// We're using a custom server (server.js) instead

export function middleware(request) {
  return NextResponse.next();
}

export const config = {
  matcher: [],
};
