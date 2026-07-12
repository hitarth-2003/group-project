import { NextRequest, NextResponse } from "next/server";

const SPRING = "http://localhost:8080";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const res = await fetch(`${SPRING}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        const data = await res.json();
        if (!res.ok) {
            return NextResponse.json({ error: data.error || "Invalid credentials" }, { status: res.status });
        }
        return NextResponse.json(data, { status: 200 });
    } catch {
        return NextResponse.json({ error: "Cannot reach backend server" }, { status: 503 });
    }
}