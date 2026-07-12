import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const SPRING = "http://localhost:8080";

export async function GET(req: NextRequest) {
    try {
        const session = await auth();

        if (!session?.backendToken) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const res = await fetch(`${SPRING}/api/files/list`, {
            headers: { Authorization: `Bearer ${session.backendToken}` },
        });

        if (!res.ok) return NextResponse.json({ error: "Failed to fetch files" }, { status: res.status });
        const data = await res.json();
        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Cannot reach backend" }, { status: 503 });
    }
}