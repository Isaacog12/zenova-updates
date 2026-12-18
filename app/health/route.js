import { NextResponse } from "next/server";
import { list } from "@vercel/blob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ ok: false, error: "Blob token is not configured" }, { status: 503 });
  }
  try {
    await list({ prefix: "apt/dists/", limit: 1, token: process.env.BLOB_READ_WRITE_TOKEN });
    return NextResponse.json({ ok: true, service: "zenova-updates", storage: "reachable" });
  } catch {
    return NextResponse.json({ ok: false, error: "Blob storage is not reachable" }, { status: 503 });
  }
}
