import { NextResponse } from "next/server";
import { list } from "@vercel/blob";
import { normalizeRepoPath, contentTypeFor } from "../../../lib/repo-path.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

async function serve(request, context) {
  const params = await context.params;
  const relativePath = normalizeRepoPath(params?.path || []);
  if (!relativePath) return new NextResponse("Not found\n", { status: 404 });

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return new NextResponse("Repository storage is not configured\n", { status: 503 });

  const storagePath = `apt/${relativePath}`;
  try {
    const result = await list({ prefix: storagePath, limit: 5, token });
    const blob = result.blobs.find(item => item.pathname === storagePath);
    if (!blob) return new NextResponse("Not found\n", { status: 404 });

    const requestHeaders = {};
    const range = request.headers.get("range");
    if (range) requestHeaders.Range = range;

    const upstream = await fetch(blob.url, {
      method: request.method === "HEAD" ? "HEAD" : "GET",
      headers: requestHeaders,
      cache: "no-store"
    });
    if (!upstream.ok && upstream.status !== 206) {
      return new NextResponse("Repository object unavailable\n", { status: upstream.status });
    }

    const headers = new Headers({
      "Content-Type": contentTypeFor(relativePath),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": relativePath.endsWith(".deb")
        ? "public, max-age=31536000, immutable"
        : "public, max-age=180, must-revalidate"
    });
    for (const name of ["content-length", "content-range", "etag", "last-modified", "accept-ranges"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }

    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: upstream.status,
      headers
    });
  } catch {
    return new NextResponse("Repository storage lookup failed\n", { status: 502 });
  }
}

export async function GET(request, context) { return serve(request, context); }
export async function HEAD(request, context) { return serve(request, context); }
