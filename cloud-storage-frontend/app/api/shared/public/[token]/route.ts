import { NextResponse } from 'next/server';
import { parseSpringJson, SPRING } from '@/lib/spring';

export async function GET(
	_req: Request,
	{ params }: { params: Promise<{ token: string }> }
) {
	const { token } = await params;
	const res = await fetch(`${SPRING}/api/shared/public/${token}`);
	const data = await parseSpringJson(res);
	return NextResponse.json(data, { status: res.status });
}
