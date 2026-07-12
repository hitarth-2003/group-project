'use client';

import { useCallback, useEffect, useState } from 'react';
import {
	listTrash,
	restoreFile,
	permanentDeleteFile,
} from '@/lib/api';
import { Shield, RotateCcw, Trash2, Loader2, FileText } from 'lucide-react';

interface TrashFile {
	id: number;
	fileName: string;
	fileSize: number;
	deletedAt: string;
	contentType: string;
}

function fmt(bytes: number) {
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1048576).toFixed(1)} MB`;
}

const panel = {
	background: 'rgba(255,255,255,0.025)',
	border: '1px solid rgba(255,255,255,0.07)',
};

export default function RecoveryPage() {
	const [files, setFiles] = useState<TrashFile[]>([]);
	const [loading, setLoading] = useState(true);
	const [busyId, setBusyId] = useState<number | null>(null);

	const load = useCallback(async () => {
		try {
			const res = await listTrash();
			setFiles(res.data);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	const handleRestore = async (id: number) => {
		setBusyId(id);
		try {
			await restoreFile(id);
			await load();
		} finally {
			setBusyId(null);
		}
	};

	const handlePermanentDelete = async (id: number) => {
		if (!confirm('Permanently delete this file? This cannot be undone.')) return;
		setBusyId(id);
		try {
			await permanentDeleteFile(id);
			await load();
		} finally {
			setBusyId(null);
		}
	};

	return (
		<div className="max-w-3xl mx-auto space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-white">Disaster Recovery</h1>
				<p className="text-white/35 text-sm mt-1">
					Restore deleted files from trash or use scheduled backups on the Backups page.
				</p>
			</div>

			<div
				className="rounded-2xl p-5 flex items-start gap-3"
				style={{ ...panel, background: 'rgba(99,102,241,0.06)' }}
			>
				<Shield className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
				<p className="text-[13px] text-white/50 leading-relaxed">
					Deleted files are kept in recovery trash for 30 days before permanent removal.
					Automated S3 snapshots provide an additional layer of disaster recovery.
				</p>
			</div>

			<div className="rounded-2xl p-6" style={panel}>
				<h2 className="text-[13px] font-bold text-white/50 uppercase tracking-widest mb-4">
					Recovery trash ({files.length})
				</h2>

				{loading ? (
					<div className="flex justify-center py-12">
						<Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
					</div>
				) : files.length === 0 ? (
					<p className="text-white/30 text-sm text-center py-8">No files in recovery trash.</p>
				) : (
					<div className="space-y-3">
						{files.map((f) => (
							<div
								key={f.id}
								className="flex items-center gap-4 p-4 rounded-xl"
								style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
							>
								<FileText className="w-8 h-8 text-white/25 shrink-0" />
								<div className="flex-1 min-w-0">
									<p className="text-[13px] font-semibold text-white truncate">
										{f.fileName}
									</p>
									<p className="text-[11px] text-white/35">
										{fmt(f.fileSize)} · Deleted{' '}
										{new Date(f.deletedAt).toLocaleString()}
									</p>
								</div>
								<button
									onClick={() => handleRestore(f.id)}
									disabled={busyId === f.id}
									className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold text-emerald-400 hover:bg-emerald-500/10 disabled:opacity-50"
								>
									<RotateCcw className="w-3.5 h-3.5" />
									Restore
								</button>
								<button
									onClick={() => handlePermanentDelete(f.id)}
									disabled={busyId === f.id}
									className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-semibold text-red-400/70 hover:bg-red-500/10 disabled:opacity-50"
								>
									<Trash2 className="w-3.5 h-3.5" />
									Delete
								</button>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
