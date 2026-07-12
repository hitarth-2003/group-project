import { auth } from '@/auth';

export const SPRING = process.env.SPRING_BACKEND_URL || 'http://localhost:8080';

export async function springFetch(
	path: string,
	init: RequestInit = {}
): Promise<Response> {
	const session = await auth();
	if (!session?.backendToken) {
		return new Response(JSON.stringify({ error: 'Not authenticated' }), {
			status: 401,
			headers: { 'Content-Type': 'application/json' },
		});
	}

	return fetch(`${SPRING}${path}`, {
		...init,
		headers: {
			Authorization: `Bearer ${session.backendToken}`,
			'Content-Type': 'application/json',
			...init.headers,
		},
	});
}

export async function parseSpringJson(res: Response): Promise<Record<string, unknown>> {
	const text = await res.text();
	if (!text) return {};
	try {
		return JSON.parse(text) as Record<string, unknown>;
	} catch {
		return { error: text || 'Invalid response from backend' };
	}
}
