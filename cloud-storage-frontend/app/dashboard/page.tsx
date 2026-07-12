'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import StatsRow from '@/components/StatsRow';
import UploadPanel from '@/components/UploadPanel';
import FileListPanel from '@/components/FileListPanel';
import StoragePanel from '@/components/StoragePanel';
import { Loader2 } from 'lucide-react';

export default function DashboardPage() {
	const { data: session, status } = useSession();
	const router = useRouter();
	const [refreshKey, setRefreshKey] = useState(0);

	// Redirect if not authenticated
	useEffect(() => {
		if (status === 'unauthenticated') router.push('/login');
	}, [status, router]);

	// Called by UploadPanel after a successful upload —
	// increments refreshKey which triggers StatsRow and FileListPanel to reload
	const handleUploadSuccess = useCallback(() => {
		setRefreshKey((k) => k + 1);
	}, []);

	if (status === 'loading') {
		return (
			<div className="flex items-center justify-center h-full py-32">
				<Loader2 className="w-6 h-6 text-indigo-400/50 animate-spin" />
			</div>
		);
	}

	return (
		<div className="max-w-6xl mx-auto space-y-6">
			{/* Page heading */}
			<div>
				<h1 className="text-2xl font-bold text-white">Cloud Management Dashboard</h1>
				<p className="text-white/35 text-sm mt-1">
					Unified storage, backup, sync &amp; recovery — welcome,{' '}
					<span className="text-indigo-400">
						{session?.user?.name || 'there'}
					</span>
				</p>
			</div>

			{/* Stats — re-renders when refreshKey changes */}
			<StatsRow key={refreshKey} />

			{/* Upload + Storage side by side */}
			<div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
				<UploadPanel onUploadSuccess={handleUploadSuccess} />
				<StoragePanel key={refreshKey} />
			</div>

			{/* File list — re-renders when refreshKey changes */}
			<FileListPanel key={`files-${refreshKey}`} />
		</div>
	);
}
