'use client';

import { useEffect, useState } from 'react';
import { getStorageStats } from '@/lib/api';
import { Files, HardDrive, Database, RefreshCw } from 'lucide-react';

function formatBytes(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
	return `${(bytes / 1073741824).toFixed(2)} GB`;
}

function fmtDate(iso: string | null) {
	if (!iso) return 'Never';
	return new Date(iso).toLocaleString();
}

export default function StatsRow() {
	const [stats, setStats] = useState<{
		usedBytes: number;
		fileCount: number;
		backupCount: number;
		lastBackupAt: string | null;
		syncEnabled: boolean;
		lastSyncAt: string | null;
		trashCount: number;
	} | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		getStorageStats()
			.then((r) => setStats(r.data))
			.catch(() => {})
			.finally(() => setLoading(false));
	}, []);

	const items = [
		{
			label: 'Stored Files',
			value: loading ? '—' : String(stats?.fileCount ?? 0),
			sub: `${stats?.trashCount ?? 0} in recovery trash`,
			icon: Files,
			color: '#818cf8',
			bg: 'rgba(99,102,241,0.1)',
		},
		{
			label: 'Storage Used',
			value: loading ? '—' : formatBytes(stats?.usedBytes ?? 0),
			sub: 'AWS S3 primary cloud',
			icon: HardDrive,
			color: '#34d399',
			bg: 'rgba(16,185,129,0.1)',
		},
		{
			label: 'Backup Snapshots',
			value: loading ? '—' : String(stats?.backupCount ?? 0),
			sub: `Last: ${fmtDate(stats?.lastBackupAt ?? null)}`,
			icon: Database,
			color: '#fbbf24',
			bg: 'rgba(245,158,11,0.1)',
		},
		{
			label: 'Cloud Sync',
			value: loading ? '—' : stats?.syncEnabled ? 'Active' : 'Paused',
			sub: `Last sync: ${fmtDate(stats?.lastSyncAt ?? null)}`,
			icon: RefreshCw,
			color: '#f472b6',
			bg: 'rgba(236,72,153,0.1)',
		},
	];

	return (
		<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
			{items.map(({ label, value, sub, icon: Icon, color, bg }) => (
				<div
					key={label}
					className="rounded-2xl p-5"
					style={{
						background: 'rgba(255,255,255,0.025)',
						border: '1px solid rgba(255,255,255,0.07)',
					}}
				>
					<div className="flex items-center justify-between mb-4">
						<span className="text-[11px] font-semibold text-white/35 uppercase tracking-[0.1em]">
							{label}
						</span>
						<div
							className="w-8 h-8 rounded-lg flex items-center justify-center"
							style={{ background: bg }}
						>
							<Icon className="w-4 h-4" style={{ color }} />
						</div>
					</div>
					<div className="text-2xl font-extrabold text-white tabular-nums">{value}</div>
					<div className="text-[11px] text-white/30 mt-1.5">{sub}</div>
				</div>
			))}
		</div>
	);
}
