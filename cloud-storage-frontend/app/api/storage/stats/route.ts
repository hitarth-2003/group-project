import { NextResponse } from 'next/server';
import { springFetch } from '@/lib/spring';

export async function GET() {
	const res = await springFetch('/api/storage/stats');
	const data = await res.json().catch(() => ({}));
	return NextResponse.json(data, { status: res.status });
}
