import { NextResponse } from 'next/server';
import { springFetch } from '@/lib/spring';

export async function POST(
	_req: Request,
	{ params }: { params: Promise<{ id: string }> }
) {
	const { id } = await params;
	const res = await springFetch(`/api/files/${id}/restore`, { method: 'POST' });
	if (res.status === 204) return new NextResponse(null, { status: 204 });
	const data = await res.json().catch(() => ({}));
	return NextResponse.json(data, { status: res.status });
}
