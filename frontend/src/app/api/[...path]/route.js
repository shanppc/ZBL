import { NextResponse } from "next/server";

export const maxDuration = 60;

const BACKEND_URL = (
  process.env.ZBL_BACKEND_URL
).replace(/\/+$/, "");

async function proxyRequest(request, context) {
  const { path = [] } = await context.params;
  const targetPath = path.map((segment) => encodeURIComponent(segment)).join("/");
  const search = request.nextUrl.search || "";
  const targetUrl = `${BACKEND_URL}/api/${targetPath}${search}`;

  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  const accept = request.headers.get("accept");
  const cookie = request.headers.get("cookie");

  if (contentType) headers.set("content-type", contentType);
  if (accept) headers.set("accept", accept);
  if (cookie) headers.set("cookie", cookie);

  const init = {
    method: request.method,
    headers,
    cache: "no-store",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    const body = await request.text();
    if (body) {
      init.body = body;
    }
  }

  let upstreamResponse;
  try {
    upstreamResponse = await fetch(targetUrl, init);
  } catch {
    return NextResponse.json(
      {
        status: "error",
        message: "Unable to reach ZBL banking backend. Please try again.",
      },
      { status: 502 }
    );
  }

  const responseBody = await upstreamResponse.arrayBuffer();
  const responseHeaders = new Headers();

  const upstreamContentType = upstreamResponse.headers.get("content-type");
  if (upstreamContentType) {
    responseHeaders.set("content-type", upstreamContentType);
  }

  const setCookies =
    typeof upstreamResponse.headers.getSetCookie === "function"
      ? upstreamResponse.headers.getSetCookie()
      : [];

  if (setCookies.length > 0) {
    for (const cookieValue of setCookies) {
      responseHeaders.append("set-cookie", cookieValue);
    }
  } else {
    const singleSetCookie = upstreamResponse.headers.get("set-cookie");
    if (singleSetCookie) {
      responseHeaders.append("set-cookie", singleSetCookie);
    }
  }

  return new NextResponse(responseBody, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });
}

export async function GET(request, context) {
  return proxyRequest(request, context);
}

export async function POST(request, context) {
  return proxyRequest(request, context);
}

export async function PUT(request, context) {
  return proxyRequest(request, context);
}

export async function PATCH(request, context) {
  return proxyRequest(request, context);
}

export async function DELETE(request, context) {
  return proxyRequest(request, context);
}
