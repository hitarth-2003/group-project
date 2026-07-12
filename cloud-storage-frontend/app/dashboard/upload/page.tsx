'use client';

import { useRouter } from 'next/navigation';
import UploadPanel from '@/components/UploadPanel';

export default function UploadPage() {
	const router = useRouter();

	return (
		<div className="max-w-6xl mx-auto space-y-5">
			<div>
				<h1 className="text-2xl font-bold text-white">Upload to Cloud</h1>
				<p className="text-white/35 text-sm mt-1">
					Transfer files securely to AWS S3 through the unified storage dashboard.
				</p>
			</div>
			<UploadPanel onUploadSuccess={() => router.push('/dashboard/files')} />
		</div>
	);
}
