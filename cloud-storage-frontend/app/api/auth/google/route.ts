import { NextRequest, NextResponse } from "next/server";

const SPRING = "http://localhost:8080";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const res = await fetch(`${SPRING}/api/auth/google`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        if (!res.ok) {
            const err = await res.text();
            return NextResponse.json({ error: err }, { status: res.status });
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ error: "Cannot reach backend" }, { status: 503 });
    }
}