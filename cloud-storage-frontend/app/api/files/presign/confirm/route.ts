import { NextRequest, NextResponse } from 'next/server';
import { parseSpringJson, springFetch } from '@/lib/spring';

export async function POST(req: NextRequest) {
	const body = await req.json();
	const res = await springFetch('/api/files/presign/confirm', {
		method: 'POST',
		body: JSON.stringify(body),
	});

	if (res.status === 401) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	const data = await parseSpringJson(res);
	return NextResponse.json(data, { status: res.status });
}
