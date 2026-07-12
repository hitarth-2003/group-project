import { NextResponse } from 'next/server';
import { springFetch } from '@/lib/spring';

export async function POST() {
	const res = await springFetch('/api/backups/run', { method: 'POST' });
	const data = await res.json().catch(() => ({}));
	return NextResponse.json(data, { status: res.status });
}
