import { NextResponse } from 'next/server';
import { parseSpringJson, springFetch } from '@/lib/spring';

export async function POST() {
	const res = await springFetch('/api/settings/sync', { method: 'POST' });

	if (res.status === 401) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	const data = await parseSpringJson(res);
	return NextResponse.json(data, { status: res.status });
}
