'use client';

import { useEffect, useState } from 'react';
import { getStorageStats } from '@/lib/api';

interface Stats {
	usedBytes: number;
	quotaBytes: number;
	fileCount: number;
	trashCount: number;
	backupCount: number;
	backupEnabled: boolean;
	lastBackupAt: string | null;
	syncEnabled: boolean;
	lastSyncAt: string | null;
	primaryProvider: string;
}

function fmt(bytes: number) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} MB`;
	return `${(bytes / 1073741824).toFixed(2)} GB`;
}

export default function StoragePanel() {
	const [stats, setStats] = useState<Stats | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		getStorageStats()
			.then((r) => setStats(r.data))
			.catch(() => {})
			.finally(() => setLoading(false));
	}, []);

	const quota = stats?.quotaBytes ?? 10737418240;
	const used = stats?.usedBytes ?? 0;
	const pct = Math.min((used / quota) * 100, 100);

	return (
		<div
			className="rounded-2xl p-6"
			style={{
				background: 'rgba(255,255,255,0.025)',
				border: '1px solid rgba(255,255,255,0.07)',
			}}
		>
			<h2 className="text-[13px] font-bold text-white/50 uppercase tracking-widest mb-5">
				Storage Monitor
			</h2>

			<div className="flex items-center justify-center mb-6">
				<div className="relative">
					<svg width="120" height="120" viewBox="0 0 120 120">
						<circle
							cx="60"
							cy="60"
							r="46"
							fill="none"
							stroke="rgba(255,255,255,0.06)"
							strokeWidth="12"
						/>
						<circle
							cx="60"
							cy="60"
							r="46"
							fill="none"
							stroke="url(#grad)"
							strokeWidth="12"
							strokeLinecap="round"
							strokeDasharray={`${2 * Math.PI * 46}`}
							strokeDashoffset={`${2 * Math.PI * 46 * (1 - pct / 100)}`}
							transform="rotate(-90 60 60)"
							style={{ transition: 'stroke-dashoffset 0.8s ease' }}
						/>
						<defs>
							<linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
								<stop offset="0%" stopColor="#6366f1" />
								<stop offset="100%" stopColor="#8b5cf6" />
							</linearGradient>
						</defs>
					</svg>
					<div className="absolute inset-0 flex flex-col items-center justify-center">
						<span className="text-xl font-extrabold text-white">
							{loading ? '—' : `${pct.toFixed(0)}%`}
						</span>
						<span className="text-[10px] text-white/30 mt-0.5">used</span>
					</div>
				</div>
			</div>

			<div className="flex justify-between mb-5 px-2">
				<div className="text-center">
					<p className="text-[11px] text-white/30 mb-1">Used</p>
					<p className="text-[15px] font-bold text-white tabular-nums">
						{loading ? '—' : fmt(used)}
					</p>
				</div>
				<div className="w-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
				<div className="text-center">
					<p className="text-[11px] text-white/30 mb-1">Free</p>
					<p className="text-[15px] font-bold text-white tabular-nums">
						{loading ? '—' : fmt(quota - used)}
					</p>
				</div>
				<div className="w-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
				<div className="text-center">
					<p className="text-[11px] text-white/30 mb-1">Quota</p>
					<p className="text-[15px] font-bold text-white">{fmt(quota)}</p>
				</div>
			</div>

			<div
				className="h-1.5 rounded-full overflow-hidden mb-5"
				style={{ background: 'rgba(255,255,255,0.07)' }}
			>
				<div
					className="h-full rounded-full transition-all duration-700"
					style={{
						width: `${pct}%`,
						background:
							pct > 80
								? 'linear-gradient(90deg,#ef4444,#f97316)'
								: 'linear-gradient(90deg,#6366f1,#8b5cf6)',
					}}
				/>
			</div>

			<div className="space-y-2 text-[12px]">
				<div className="flex justify-between text-white/45">
					<span>Provider</span>
					<span className="text-emerald-400 font-semibold">
						{stats?.primaryProvider ?? 'AWS S3'}
					</span>
				</div>
				<div className="flex justify-between text-white/45">
					<span>Active files</span>
					<span className="text-white/70 font-mono">{stats?.fileCount ?? '—'}</span>
				</div>
				<div className="flex justify-between text-white/45">
					<span>Backups</span>
					<span className="text-white/70 font-mono">{stats?.backupCount ?? '—'}</span>
				</div>
				<div className="flex justify-between text-white/45">
					<span>Auto-backup</span>
					<span className={stats?.backupEnabled ? 'text-emerald-400' : 'text-white/30'}>
						{loading ? '—' : stats?.backupEnabled ? 'Enabled' : 'Disabled'}
					</span>
				</div>
			</div>
		</div>
	);
}
