import { NextResponse } from "next/server";

// This file is no longer used for Socket.IO
// We're using a custom server (server.js) instead

export async function GET(req) {
  return NextResponse.json({
    message: "Socket.IO is handled by the custom server",
  });
}

export async function POST(req) {
  return NextResponse.json({
    message: "Socket.IO is handled by the custom server",
  });
}

export async function OPTIONS(req) {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    },
  });
}
