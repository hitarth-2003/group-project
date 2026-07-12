'use client';

import { useEffect, useState, useCallback } from 'react';
import { listFiles, deleteFile, downloadFilePresigned } from '@/lib/api';
import ShareLinkModal from '@/components/ShareLinkModal';
import { useSearch } from '@/context/SearchContext';
import {
	FileImage,
	FileVideo,
	FileText,
	FileArchive,
	File,
	Download,
	Trash2,
	Loader2,
	Search,
	SlidersHorizontal,
	Share2,
} from 'lucide-react';

interface FileItem {
	id: number;
	fileName: string;
	contentType: string;
	fileSize: number;
	uploadedAt: string;
}

interface Props {
	onRefresh?: () => void;
}

function getIcon(ct: string) {
	const s = 'w-4 h-4';
	if (ct?.startsWith('image/'))
		return {
			el: <FileImage className={s} />,
			color: '#f472b6',
			bg: 'rgba(236,72,153,0.12)',
		};
	if (ct?.startsWith('video/'))
		return {
			el: <FileVideo className={s} />,
			color: '#a78bfa',
			bg: 'rgba(139,92,246,0.12)',
		};
	if (ct?.includes('pdf') || ct?.includes('text'))
		return {
			el: <FileText className={s} />,
			color: '#f87171',
			bg: 'rgba(239,68,68,0.12)',
		};
	if (ct?.includes('zip') || ct?.includes('tar'))
		return {
			el: <FileArchive className={s} />,
			color: '#fbbf24',
			bg: 'rgba(245,158,11,0.12)',
		};
	return {
		el: <File className={s} />,
		color: '#94a3b8',
		bg: 'rgba(148,163,184,0.1)',
	};
}

function fmt(b: number) {
	if (!b) return '—';
	if (b < 1024) return `${b} B`;
	if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
	return `${(b / 1048576).toFixed(1)} MB`;
}

function relTime(d: string) {
	const diff = Date.now() - new Date(d).getTime();
	if (diff < 60000) return 'Just now';
	if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
	if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
	if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
	return new Date(d).toLocaleDateString('en-IN', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
}

export default function FileListPanel({ onRefresh }: Props) {
	const { query } = useSearch();
	const [files, setFiles] = useState<FileItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [filter, setFilter] = useState('all');
	const [deletingId, setDeletingId] = useState<number | null>(null);
	const [downloadingId, setDownloadingId] = useState<number | null>(null);
	const [shareFileId, setShareFileId] = useState<number | undefined>();
	const [shareOpen, setShareOpen] = useState(false);

	const load = useCallback(() => {
		setLoading(true);
		listFiles()
			.then((r) => setFiles(r.data))
			.catch(() => {})
			.finally(() => setLoading(false));
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	const filtered = files.filter((f) => {
		const matchQ = f.fileName.toLowerCase().includes(query.toLowerCase());
		const matchF =
			filter === 'all'
				? true
				: filter === 'images'
					? f.contentType?.startsWith('image/')
					: filter === 'videos'
						? f.contentType?.startsWith('video/')
						: filter === 'documents'
							? f.contentType?.includes('pdf') ||
								f.contentType?.includes('text')
							: filter === 'archives'
								? f.contentType?.includes('zip') ||
									f.contentType?.includes('tar')
								: true;
		return matchQ && matchF;
	});

	const handleDownload = async (f: FileItem) => {
		setDownloadingId(f.id);
		try {
			await downloadFilePresigned(f.id, f.fileName);
		} catch {
			console.error('Presigned download failed');
		} finally {
			setDownloadingId(null);
		}
	};

	const handleDelete = async (f: FileItem) => {
		if (!confirm(`Delete "${f.fileName}"? This cannot be undone.`)) return;
		setDeletingId(f.id);
		try {
			await deleteFile(f.id);
			load();
			onRefresh?.();
		} finally {
			setDeletingId(null);
		}
	};

	const filterBtns = ['all', 'images', 'videos', 'documents', 'archives'];

	return (
	<>
		<div
			className="rounded-2xl p-6"
			style={{
				background: 'rgba(255,255,255,0.025)',
				border: '1px solid rgba(255,255,255,0.07)',
			}}
		>
			{/* Header */}
			<div className="flex items-center justify-between mb-5">
				<h2 className="text-[13px] font-bold text-white/50 uppercase tracking-widest">
					Recent Files
					<span className="ml-2 text-indigo-400 normal-case tracking-normal font-semibold text-[12px]">
						({files.length})
					</span>
				</h2>
				<div className="flex items-center gap-2">
					<div
						className="flex items-center gap-2 px-3 py-1.5"
						style={{
							background: 'rgba(255,255,255,0.04)',
							border: '1px solid rgba(255,255,255,0.08)',
							borderRadius: '8px',
						}}
					>
						<Search className="w-3 h-3 text-white/30" />
						<input
							value={query}
							readOnly
							placeholder="Use top search bar…"
							className="bg-transparent outline-none text-[12px] text-white placeholder-white/25 w-32 cursor-default"
						/>
					</div>
					<button
						onClick={load}
						className="w-8 h-8 flex items-center justify-center rounded-lg transition-colors hover:bg-white/5"
						style={{ border: '1px solid rgba(255,255,255,0.08)' }}
						title="Refresh"
					>
						<SlidersHorizontal className="w-3.5 h-3.5 text-white/30" />
					</button>
				</div>
			</div>

			{/* Filter pills */}
			<div className="flex gap-2 mb-5 flex-wrap">
				{filterBtns.map((f) => (
					<button
						key={f}
						onClick={() => setFilter(f)}
						className="px-3 py-1 rounded-full text-[11px] font-semibold capitalize transition-all"
						style={{
							background:
								filter === f
									? 'rgba(99,102,241,0.15)'
									: 'rgba(255,255,255,0.04)',
							border: `1px solid ${filter === f ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`,
							color: filter === f ? '#a5b4fc' : 'rgba(255,255,255,0.35)',
						}}
					>
						{f}
					</button>
				))}
			</div>

			{/* Table header */}
			<div
				className="grid gap-3 px-3 py-2 mb-1 text-[10px] font-semibold text-white/25 uppercase tracking-[0.1em]"
				style={{
					gridTemplateColumns: '40px 1fr 100px 90px 80px',
					borderBottom: '1px solid rgba(255,255,255,0.05)',
				}}
			>
				<span />
				<span>Name</span>
				<span>Type</span>
				<span>Size</span>
				<span>Actions</span>
			</div>

			{/* Rows */}
			{loading ? (
				<div className="flex items-center justify-center py-16">
					<Loader2 className="w-5 h-5 text-indigo-400/50 animate-spin" />
				</div>
			) : filtered.length === 0 ? (
				<div className="flex flex-col items-center py-16 text-center">
					<File className="w-10 h-10 text-white/8 mb-3" />
					<p className="text-[13px] text-white/25">
						{query || filter !== 'all'
							? 'No files match your search'
							: 'No files yet — upload one above!'}
					</p>
				</div>
			) : (
				<div className="space-y-1">
					{filtered.map((f) => {
						const { el, color, bg } = getIcon(f.contentType);
						return (
							<div
								key={f.id}
								className="group grid gap-3 px-3 py-3 rounded-xl items-center transition-all"
								style={{ gridTemplateColumns: '40px 1fr 100px 90px 80px' }}
								onMouseEnter={(e) =>
									(e.currentTarget.style.background = 'rgba(255,255,255,0.04)')
								}
								onMouseLeave={(e) =>
									(e.currentTarget.style.background = 'transparent')
								}
							>
								{/* Icon */}
								<div
									className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
									style={{ background: bg, color }}
								>
									{el}
								</div>

								{/* Name + date */}
								<div className="min-w-0">
									<p className="text-[13px] font-semibold text-white/80 truncate leading-tight">
										{f.fileName}
									</p>
									<p className="text-[11px] text-white/25 mt-0.5 font-mono">
										{relTime(f.uploadedAt)}
									</p>
								</div>

								{/* Type */}
								<span className="text-[11px] text-white/35 truncate">
									{f.contentType?.split('/')[1]?.toUpperCase() || 'FILE'}
								</span>

								{/* Size */}
								<span className="text-[12px] text-white/35 font-mono tabular-nums">
									{fmt(f.fileSize)}
								</span>

								{/* Actions */}
								<div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
									<button
										onClick={() => { setShareFileId(f.id); setShareOpen(true); }}
										title="Share"
										className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-pink-400 hover:bg-pink-500/10 transition-all"
									>
										<Share2 className="w-3.5 h-3.5" />
									</button>
									<button
										onClick={() => handleDownload(f)}
										disabled={downloadingId === f.id}
										title="Download"
										className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all"
									>
										{downloadingId === f.id ? (
											<Loader2 className="w-3.5 h-3.5 animate-spin" />
										) : (
											<Download className="w-3.5 h-3.5" />
										)}
									</button>
									<button
										onClick={() => handleDelete(f)}
										disabled={deletingId === f.id}
										title="Delete"
										className="w-7 h-7 rounded-lg flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
									>
										{deletingId === f.id ? (
											<Loader2 className="w-3.5 h-3.5 animate-spin" />
										) : (
											<Trash2 className="w-3.5 h-3.5" />
										)}
									</button>
								</div>
							</div>
						);
					})}
				</div>
			)}
		</div>

		<ShareLinkModal
			open={shareOpen}
			onClose={() => setShareOpen(false)}
			defaultFileId={shareFileId}
		/>
	</>
	);
}
