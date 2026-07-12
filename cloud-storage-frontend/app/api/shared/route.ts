import { NextRequest, NextResponse } from 'next/server';
import { parseSpringJson, springFetch } from '@/lib/spring';

export async function GET() {
	const res = await springFetch('/api/shared');
	if (res.status === 401) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}
	const text = await res.text();
	if (!text) return NextResponse.json([], { status: res.status });
	try {
		return NextResponse.json(JSON.parse(text), { status: res.status });
	} catch {
		return NextResponse.json({ error: text }, { status: res.status });
	}
}

export async function POST(req: NextRequest) {
	const body = await req.json();
	const res = await springFetch('/api/shared', {
		method: 'POST',
		body: JSON.stringify(body),
	});
	if (res.status === 401) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}
	const data = await parseSpringJson(res);
	return NextResponse.json(data, { status: res.status });
}
