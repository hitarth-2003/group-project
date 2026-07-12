'use client';

import { useCallback, useEffect, useState } from 'react';
import { getPreferences, updatePreferences, syncNow } from '@/lib/api';
import { RefreshCw, Loader2, Cloud, Smartphone, Monitor } from 'lucide-react';

const panel = {
	background: 'rgba(255,255,255,0.025)',
	border: '1px solid rgba(255,255,255,0.07)',
};

export default function SyncPage() {
	const [syncEnabled, setSyncEnabled] = useState(true);
	const [lastSyncAt, setLastSyncAt] = useState<string | null>(null);
	const [loading, setLoading] = useState(true);
	const [syncing, setSyncing] = useState(false);
	const [syncMessage, setSyncMessage] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const load = useCallback(async () => {
		try {
			const res = await getPreferences();
			setSyncEnabled(res.data.syncEnabled);
			setLastSyncAt(res.data.lastSyncAt);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	const toggleSync = async () => {
		const next = !syncEnabled;
		setSyncEnabled(next);
		await updatePreferences({ syncEnabled: next });
	};

	const handleSyncNow = async () => {
		setSyncing(true);
		setError(null);
		setSyncMessage(null);
		try {
			const res = await syncNow();
			setLastSyncAt(res.data.lastSyncAt);
			setSyncMessage(res.data.message ?? 'Sync completed');
		} catch {
			setError('Sync failed. Ensure the backend is running and you are signed in.');
		} finally {
			setSyncing(false);
		}
	};

	if (loading) {
		return (
			<div className="flex justify-center py-24">
				<Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
			</div>
		);
	}

	return (
		<div className="max-w-3xl mx-auto space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-white">Cloud Sync</h1>
				<p className="text-white/35 text-sm mt-1">
					Keep your files synchronized across devices through the unified cloud dashboard.
				</p>
			</div>

			<div className="rounded-2xl p-6" style={panel}>
				<div className="flex items-center justify-between mb-6">
					<div className="flex items-center gap-3">
						<div
							className="w-10 h-10 rounded-xl flex items-center justify-center"
							style={{ background: 'rgba(236,72,153,0.12)' }}
						>
							<RefreshCw className="w-5 h-5 text-pink-400" />
						</div>
						<div>
							<p className="font-semibold text-white">Sync status</p>
							<p className="text-[12px] text-white/35">
								{syncEnabled ? 'Active — changes propagate to cloud' : 'Paused'}
							</p>
						</div>
					</div>
					<button
						onClick={toggleSync}
						className="px-4 py-2 rounded-xl text-[13px] font-semibold text-white"
						style={{
							background: syncEnabled
								? 'rgba(16,185,129,0.15)'
								: 'rgba(255,255,255,0.06)',
							border: `1px solid ${syncEnabled ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.1)'}`,
						}}
					>
						{syncEnabled ? 'On' : 'Off'}
					</button>
				</div>

				<p className="text-[12px] text-white/40 mb-4">
					Last sync:{' '}
					{lastSyncAt ? new Date(lastSyncAt).toLocaleString() : 'Never'}
				</p>

				{syncMessage && (
					<p className="text-[12px] text-emerald-400/90 mb-3">{syncMessage}</p>
				)}
				{error && (
					<p className="text-[12px] text-red-400/90 mb-3">{error}</p>
				)}

				<button
					onClick={handleSyncNow}
					disabled={syncing || !syncEnabled}
					className="flex items-center gap-2 px-5 py-3 rounded-xl text-[13px] font-bold text-white disabled:opacity-50"
					style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
				>
					{syncing ? (
						<Loader2 className="w-4 h-4 animate-spin" />
					) : (
						<RefreshCw className="w-4 h-4" />
					)}
					Sync now
				</button>
			</div>

			<div className="rounded-2xl p-6" style={panel}>
				<h2 className="text-[13px] font-bold text-white/50 uppercase tracking-widest mb-4">
					Connected endpoints
				</h2>
				<div className="space-y-3">
					{[
						{ icon: Monitor, name: 'Web dashboard', status: 'Connected' },
						{ icon: Cloud, name: 'AWS S3 primary', status: 'Synced' },
						{ icon: Smartphone, name: 'Mobile (coming soon)', status: 'Planned' },
					].map(({ icon: Icon, name, status }) => (
						<div
							key={name}
							className="flex items-center gap-4 p-4 rounded-xl"
							style={{ background: 'rgba(255,255,255,0.03)' }}
						>
							<Icon className="w-5 h-5 text-indigo-400" />
							<span className="flex-1 text-[13px] text-white/70">{name}</span>
							<span className="text-[11px] text-emerald-400/80">{status}</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}
