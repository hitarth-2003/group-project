import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const SPRING = "http://localhost:8080";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.backendToken) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const { id } = await params;

    const res = await fetch(`${SPRING}/api/files/download/${id}`, {
      headers: { Authorization: `Bearer ${session.backendToken}` },
    });

    if (!res.ok) return NextResponse.json({ error: "File not found" }, { status: res.status });

    const blob = await res.blob();
    const disposition = res.headers.get("Content-Disposition") ?? `attachment; filename="file"`;
    const contentType = res.headers.get("Content-Type") ?? "application/octet-stream";

    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Disposition": contentType,
        "Content-Type": disposition,
      },
    });
  } catch {
    return NextResponse.json({ error: "Cannot reach backend" }, { status: 503 });
  }
}