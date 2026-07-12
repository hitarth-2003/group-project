import { NextResponse } from 'next/server';
import { parseSpringJson, springFetch } from '@/lib/spring';

export async function DELETE(
	_req: Request,
	{ params }: { params: Promise<{ id: string }> }
) {
	const { id } = await params;
	const res = await springFetch(`/api/shared/${id}`, { method: 'DELETE' });
	if (res.status === 204) return new NextResponse(null, { status: 204 });
	if (res.status === 401) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}
	const data = await parseSpringJson(res);
	return NextResponse.json(data, { status: res.status });
}
