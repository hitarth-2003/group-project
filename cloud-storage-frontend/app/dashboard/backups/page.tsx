'use client';

import { useCallback, useEffect, useState } from 'react';
import {
	getBackupSchedule,
	updateBackupSchedule,
	listBackupRuns,
	runBackupNow,
} from '@/lib/api';
import {
	Database,
	Loader2,
	Play,
	CheckCircle2,
	XCircle,
	Search,
	Cloud,
	Share2,
	ChevronDown,
	User,
} from 'lucide-react';

interface Schedule {
	enabled: boolean;
	frequency: string;
	hourOfDay: number;
	lastRunAt: string | null;
	nextRunAt: string | null;
}

interface BackupRun {
	id: number;
	startedAt: string;
	completedAt: string | null;
	status: string;
	filesBackedUp: number;
	totalBytes: number;
	message: string;
}

function fmtBytes(n: number) {
	if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
	if (n < 1073741824) return `${(n / 1048576).toFixed(1)} MB`;
	return `${(n / 1073741824).toFixed(2)} GB`;
}

const panel = {
	background: 'rgba(255,255,255,0.025)',
	border: '1px solid rgba(255,255,255,0.07)',
};

export default function BackupsPage() {
	const [schedule, setSchedule] = useState<Schedule | null>(null);
	const [runs, setRuns] = useState<BackupRun[]>([]);
	const [loading, setLoading] = useState(true);
	const [running, setRunning] = useState(false);
	const [saving, setSaving] = useState(false);
	const [searchTerm, setSearchTerm] = useState('');

	const load = useCallback(async () => {
		try {
			const [s, r] = await Promise.all([getBackupSchedule(), listBackupRuns()]);
			setSchedule(s.data);
			setRuns(r.data);
		} catch {
			// ignore
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	const saveSchedule = async (patch: Partial<Schedule>) => {
		if (!schedule) return;
		setSaving(true);
		const next = { ...schedule, ...patch };
		try {
			const res = await updateBackupSchedule({
				enabled: next.enabled,
				frequency: next.frequency,
				hourOfDay: next.hourOfDay,
			});
			setSchedule(res.data);
		} finally {
			setSaving(false);
		}
	};

	const handleRunNow = async () => {
		setRunning(true);
		try {
			await runBackupNow();
			await load();
		} finally {
			setRunning(false);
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
		<div className="max-w-4xl mx-auto space-y-6">
			{/* Header */}
			<div>
				<h1 className="text-2xl font-bold text-white">Automated Backups</h1>
				<p className="text-white/35 text-sm mt-1">
					Schedule snapshots to AWS S3 and run on-demand disaster recovery
					backups.
				</p>
			</div>

			{/* Backup Schedule Panel */}
			<div
				className="rounded-2xl p-6"
				style={panel}
			>
				<div className="flex items-center justify-between mb-6">
					<div className="flex items-center gap-3">
						<div
							className="w-10 h-10 rounded-xl flex items-center justify-center"
							style={{ background: 'rgba(99,102,241,0.12)' }}
						>
							<Database className="w-5 h-5 text-indigo-400" />
						</div>
						<div>
							<p className="font-semibold text-white">Backup schedule</p>
							<p className="text-[12px] text-white/35">
								{schedule?.enabled
									? 'Automatic backups enabled'
									: 'Manual only'}
							</p>
						</div>
					</div>
					<button
						onClick={() => saveSchedule({ enabled: !schedule?.enabled })}
						disabled={saving}
						className="px-4 py-2 rounded-xl text-[13px] font-semibold text-white transition-all"
						style={{
							background: schedule?.enabled
								? 'rgba(16,185,129,0.15)'
								: 'rgba(255,255,255,0.06)',
							border: `1px solid ${schedule?.enabled ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.1)'}`,
						}}
					>
						{schedule?.enabled ? 'Enabled' : 'Disabled'}
					</button>
				</div>

				<div className="grid sm:grid-cols-2 gap-4">
					<div>
						<label className="text-[11px] text-white/35 uppercase tracking-wider mb-2 block">
							Frequency
						</label>
						<select
							value={schedule?.frequency ?? 'DAILY'}
							onChange={(e) => saveSchedule({ frequency: e.target.value })}
							className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-[13px] outline-none focus:border-indigo-400/50 transition-colors [&>option]:bg-gray-900 [&>option]:text-white"
						>
							<option
								value="DAILY"
								className="bg-gray-900 text-white"
							>
								Daily
							</option>
							<option
								value="WEEKLY"
								className="bg-gray-900 text-white"
							>
								Weekly
							</option>
						</select>
					</div>
					<div>
						<label className="text-[11px] text-white/35 uppercase tracking-wider mb-2 block">
							Run at hour (0–23)
						</label>
						<input
							type="number"
							min={0}
							max={23}
							value={schedule?.hourOfDay ?? 2}
							onChange={(e) =>
								saveSchedule({ hourOfDay: Number(e.target.value) })
							}
							className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-[13px] outline-none focus:border-indigo-400/50 transition-colors"
						/>
					</div>
				</div>
			</div>

			{/* Run Backup Button */}
			<div>
				<button
					onClick={handleRunNow}
					disabled={running}
					className="flex items-center gap-2 px-5 py-3 rounded-xl text-[13px] font-bold text-white disabled:opacity-50 transition-all hover:opacity-90"
					style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
				>
					{running ? (
						<Loader2 className="w-4 h-4 animate-spin" />
					) : (
						<Play className="w-4 h-4" />
					)}
					Run backup now
				</button>
			</div>

			{/* Search Bar */}
			<div className="relative">
				<Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
				<input
					type="text"
					placeholder="Search files..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-[13px] placeholder:text-white/25 outline-none focus:border-indigo-400/50 transition-colors"
				/>
			</div>

			{/* Backup History */}
			<div
				className="rounded-2xl p-6"
				style={panel}
			>
				<h2 className="text-[13px] font-bold text-white/50 uppercase tracking-widest mb-4">
					Backup history
				</h2>
				{runs.length === 0 ? (
					<p className="text-white/30 text-sm">
						No backups yet. Run your first backup above.
					</p>
				) : (
					<div className="space-y-3">
						{runs.slice(0, 5).map((run) => (
							<div
								key={run.id}
								className="flex items-center gap-4 p-4 rounded-xl"
								style={{
									background: 'rgba(255,255,255,0.03)',
									border: '1px solid rgba(255,255,255,0.06)',
								}}
							>
								{run.status === 'SUCCESS' ? (
									<CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
								) : (
									<XCircle className="w-5 h-5 text-red-400 shrink-0" />
								)}
								<div className="flex-1 min-w-0">
									<p className="text-[13px] font-semibold text-white">
										{run.status} — {run.filesBackedUp} files (
										{fmtBytes(run.totalBytes)})
									</p>
									<p className="text-[11px] text-white/35 truncate">
										{new Date(run.startedAt).toLocaleString()} - Backed up{' '}
										{run.filesBackedUp} files to AWS S3
									</p>
								</div>
							</div>
						))}
					</div>
				)}
			</div>

			{/* Bottom Section: Cloud Providers & Shared */}
			<div className="grid sm:grid-cols-2 gap-4">
				{/* Cloud Providers */}
				<div
					className="rounded-2xl p-4"
					style={panel}
				>
					<div className="flex items-center gap-3">
						<div
							className="w-8 h-8 rounded-lg flex items-center justify-center"
							style={{ background: 'rgba(99,102,241,0.1)' }}
						>
							<Cloud className="w-4 h-4 text-indigo-400" />
						</div>
						<div>
							<p className="text-[13px] font-semibold text-white">
								Cloud Providers
							</p>
							<p className="text-[11px] text-white/35">AWS S3</p>
						</div>
					</div>
				</div>

				{/* Shared */}
				<div
					className="rounded-2xl p-4"
					style={panel}
				>
					<div className="flex items-center gap-3">
						<div
							className="w-8 h-8 rounded-lg flex items-center justify-center"
							style={{ background: 'rgba(99,102,241,0.1)' }}
						>
							<Share2 className="w-4 h-4 text-indigo-400" />
						</div>
						<div>
							<p className="text-[13px] font-semibold text-white">Shared</p>
							<p className="text-[11px] text-white/35">Not shared</p>
						</div>
					</div>
				</div>
			</div>

			{/* User Section */}
			<div className="flex items-center justify-between pt-4 border-t border-white/5">
				<div className="flex items-center gap-3">
					<div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
						<User className="w-5 h-5 text-white" />
					</div>
					<div>
						<p className="text-[13px] font-semibold text-white">
							Karansinh Chauhan
						</p>
						<p className="text-[11px] text-white/35">ksinh.510@gmail.com</p>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
						<span className="text-[12px] text-white">ENG</span>
						<ChevronDown className="w-3 h-3 text-white/35" />
					</div>
					<div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
						<span className="text-[12px] text-white">IN</span>
						<ChevronDown className="w-3 h-3 text-white/35" />
					</div>
					<span className="text-[11px] text-white/35 ml-2">
						{new Date().toLocaleTimeString('en-US', {
							hour: '2-digit',
							minute: '2-digit',
						})}{' '}
						{new Date().toLocaleDateString('en-US', {
							month: '2-digit',
							day: '2-digit',
							year: 'numeric',
						})}
					</span>
				</div>
			</div>
		</div>
	);
}
