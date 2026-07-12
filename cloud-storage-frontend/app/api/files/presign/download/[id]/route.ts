import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const SPRING = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth();
    if (!session?.backendToken)
        return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const { id } = await params;
    const res = await fetch(`${SPRING}/api/files/presign/download/${id}`, {
        headers: { Authorization: `Bearer ${session.backendToken}` },
    });

    const url = await res.text();
    return NextResponse.json({ url }, { status: res.status });
}