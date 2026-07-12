import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

const SPRING = "http://localhost:8080";

export async function POST(req: NextRequest) {
    try {
        const session = await auth();

        if (!session?.backendToken) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        const formData = await req.formData();

        const res = await fetch(`${SPRING}/api/files/upload`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${session.backendToken}`,
                // DO NOT set Content-Type — fetch sets multipart boundary automatically
            },
            body: formData,
        });

        const text = await res.text();
        if (!res.ok) return NextResponse.json({ error: text }, { status: res.status });
        return NextResponse.json({ message: text });
    } catch (err) {
        console.error("Upload error:", err);
        return NextResponse.json({ error: "Cannot reach backend" }, { status: 503 });
    }
}