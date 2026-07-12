import { NextRequest, NextResponse } from "next/server";

const SPRING = "http://localhost:8080";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const res = await fetch(`${SPRING}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        const text = await res.text();
        if (!res.ok) {
            return NextResponse.json({ error: text }, { status: res.status });
        }
        return NextResponse.json({ message: text }, { status: 200 });
    } catch {
        return NextResponse.json({ error: "Cannot reach backend server" }, { status: 503 });
    }
}