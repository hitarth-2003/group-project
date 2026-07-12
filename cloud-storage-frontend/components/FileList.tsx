'use client';

import { downloadFile, deleteFile } from '@/lib/api';
import { useState } from 'react';
import {
	File,
	FileText,
	FileImage,
	FileVideo,
	FileArchive,
	FileCode,
	Download,
	Trash2,
	Loader2,
	HardDrive,
} from 'lucide-react';

interface FileItem {
	id: number;
	fileName: string;
	contentType: string;
	fileSize: number;
	uploadedAt: string;
}

interface Props {
	files: FileItem[];
	onRefresh: () => void;
}

function getFileIcon(contentType: string) {
	const cls = 'w-4 h-4';
	if (contentType?.startsWith('image/'))
		return <FileImage className={`${cls} text-pink-400`} />;
	if (contentType?.startsWith('video/'))
		return <FileVideo className={`${cls} text-violet-400`} />;
	if (contentType?.includes('pdf'))
		return <FileText className={`${cls} text-red-400`} />;
	if (contentType?.includes('text') || contentType?.includes('json'))
		return <FileCode className={`${cls} text-sky-400`} />;
	if (
		contentType?.includes('zip') ||
		contentType?.includes('tar') ||
		contentType?.includes('gz')
	)
		return <FileArchive className={`${cls} text-amber-400`} />;
	return <File className={`${cls} text-white/35`} />;
}

function getFileColor(contentType: string) {
	if (contentType?.startsWith('image/'))
		return 'bg-pink-500/10 border-pink-500/20';
	if (contentType?.startsWith('video/'))
		return 'bg-violet-500/10 border-violet-500/20';
	if (contentType?.includes('pdf')) return 'bg-red-500/10 border-red-500/20';
	if (contentType?.includes('text') || contentType?.includes('json'))
		return 'bg-sky-500/10 border-sky-500/20';
	if (contentType?.includes('zip'))
		return 'bg-amber-500/10 border-amber-500/20';
	return 'bg-white/[0.04] border-white/[0.08]';
}

function formatSize(bytes: number) {
	if (!bytes) return '—';
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1048576).toFixed(2)} MB`;
}

function formatDate(dateStr: string) {
	const d = new Date(dateStr);
	const now = new Date();
	const diff = now.getTime() - d.getTime();
	if (diff < 60000) return 'Just now';
	if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
	if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
	if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;
	return d.toLocaleDateString('en-IN', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
}

function getExt(fileName: string) {
	return fileName.split('.').pop()?.toUpperCase() || 'FILE';
}

export default function FileList({ files, onRefresh }: Props) {
	const [deletingId, setDeletingId] = useState<number | null>(null);
	const [downloadingId, setDownloadingId] = useState<number | null>(null);

	const handleDownload = async (file: FileItem) => {
		setDownloadingId(file.id);
		try {
			await downloadFile(file.id, file.fileName);
		} finally {
			setDownloadingId(null);
		}
	};

	const handleDelete = async (file: FileItem) => {
		if (!confirm(`Delete "${file.fileName}"? This cannot be undone.`)) return;
		setDeletingId(file.id);
		try {
			await deleteFile(file.id);
			onRefresh();
		} finally {
			setDeletingId(null);
		}
	};

	if (files.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-24">
				<div className="w-20 h-20 rounded-3xl bg-white/3 border border-white/7 flex items-center justify-center mb-5">
					<HardDrive className="w-8 h-8 text-white/10" />
				</div>
				<p className="text-white/30 font-medium text-sm">Your vault is empty</p>
				<p className="text-white/15 text-xs mt-1.5">
					Upload files to get started
				</p>
			</div>
		);
	}

	return (
		<div>
			{/* Header row */}
			<div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 items-center px-4 mb-2">
				<div className="w-9" />
				<span className="text-xs text-white/25 uppercase tracking-widest font-medium">
					Name
				</span>
				<span className="text-xs text-white/25 uppercase tracking-widest font-medium w-20 text-right">
					Size
				</span>
				<span className="text-xs text-white/25 uppercase tracking-widest font-medium w-24 text-right">
					Uploaded
				</span>
				<div className="w-16" />
			</div>

			<div className="space-y-1.5">
				{files.map((file) => (
					<div
						key={file.id}
						className="group grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 items-center bg-white/25 hover:bg-white/5 border border-white/6 hover:border-white/10 rounded-xl px-4 py-3 transition-all duration-200"
					>
						{/* Icon */}
						<div
							className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${getFileColor(file.contentType)}`}
						>
							{getFileIcon(file.contentType)}
						</div>

						{/* Name + type */}
						<div className="min-w-0">
							<p className="text-sm text-white/80 font-medium truncate leading-tight">
								{file.fileName}
							</p>
							<p className="text-xs text-white/25 mt-0.5 font-mono">
								{getExt(file.fileName)}
							</p>
						</div>

						{/* Size */}
						<span className="text-xs text-white/30 font-mono w-20 text-right tabular-nums">
							{formatSize(file.fileSize)}
						</span>

						{/* Date */}
						<span className="text-xs text-white/30 w-24 text-right">
							{formatDate(file.uploadedAt)}
						</span>

						{/* Actions */}
						<div className="flex items-center gap-1 w-16 justify-end">
							<button
								onClick={() => handleDownload(file)}
								disabled={downloadingId === file.id}
								title="Download"
								className="w-8 h-8 rounded-lg flex items-center justify-center text-white/25 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all opacity-0 group-hover:opacity-100"
							>
								{downloadingId === file.id ? (
									<Loader2 className="w-3.5 h-3.5 animate-spin" />
								) : (
									<Download className="w-3.5 h-3.5" />
								)}
							</button>
							<button
								onClick={() => handleDelete(file)}
								disabled={deletingId === file.id}
								title="Delete"
								className="w-8 h-8 rounded-lg flex items-center justify-center text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
							>
								{deletingId === file.id ? (
									<Loader2 className="w-3.5 h-3.5 animate-spin" />
								) : (
									<Trash2 className="w-3.5 h-3.5" />
								)}
							</button>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
