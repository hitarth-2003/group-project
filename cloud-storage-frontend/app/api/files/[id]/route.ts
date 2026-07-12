import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const SPRING = "http://localhost:8080";

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();

        if (!session?.backendToken) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const { id } = await params;

        const res = await fetch(`${SPRING}/api/files/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${session.backendToken}` },
        });

        if (!res.ok) return NextResponse.json({ error: "Delete failed" }, { status: res.status });
        return new NextResponse(null, { status: 204 });
    } catch {
        return NextResponse.json({ error: "Cannot reach backend" }, { status: 503 });
    }
}   