import { NextRequest, NextResponse } from 'next/server';
import { springFetch } from '@/lib/spring';

export async function GET() {
	const res = await springFetch('/api/settings/preferences');
	const data = await res.json().catch(() => ({}));
	return NextResponse.json(data, { status: res.status });
}

export async function PUT(req: NextRequest) {
	const body = await req.json();
	const res = await springFetch('/api/settings/preferences', {
		method: 'PUT',
		body: JSON.stringify(body),
	});
	const data = await res.json().catch(() => ({}));
	return NextResponse.json(data, { status: res.status });
}
