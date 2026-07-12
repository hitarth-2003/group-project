import { NextResponse } from 'next/server';
import { parseSpringJson, springFetch } from '@/lib/spring';

export async function GET() {
	const res = await springFetch('/api/notifications');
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
