'use client';

import { useState, useCallback, useRef } from 'react';
import { uploadFilePresigned } from '@/lib/api';
import { CloudUpload, CheckCircle2, Loader2, X, FileText } from 'lucide-react';

interface Props {
	onUploadSuccess?: () => void;
}

export default function UploadPanel({ onUploadSuccess }: Props) {
	const [dragging, setDragging] = useState(false);
	const [file, setFile] = useState<File | null>(null);
	const [progress, setProgress] = useState(0);
	const [status, setStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>(
		'idle',
	);
	const [errorMsg, setErrorMsg] = useState('');
	const inputRef = useRef<HTMLInputElement>(null);

	const reset = () => {
		setFile(null);
		setProgress(0);
		setStatus('idle');
		setErrorMsg('');
	};

	const handleUpload = useCallback(
		async (f: File) => {
			setFile(f);
			setStatus('uploading');
			setProgress(0);

			try {
				await uploadFilePresigned(f, (pct) => setProgress(pct));
				setProgress(100);
				setStatus('done');
				onUploadSuccess?.();
			} catch (err: any) {
				setStatus('error');
				setErrorMsg(err?.message || 'Upload failed. Try again.');
			}
		},
		[onUploadSuccess],
	);

	const onDrop = useCallback(
		(e: React.DragEvent) => {
			e.preventDefault();
			setDragging(false);
			const dropped = e.dataTransfer.files[0];
			if (dropped) handleUpload(dropped);
		},
		[handleUpload],
	);

	const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const picked = e.target.files?.[0];
		if (picked) handleUpload(picked);
		e.target.value = '';
	};

	const formatSize = (bytes: number) => {
		if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / 1048576).toFixed(1)} MB`;
	};

	return (
		<div
			className="rounded-2xl p-6"
			style={{
				background: 'rgba(255,255,255,0.025)',
				border: '1px solid rgba(255,255,255,0.07)',
			}}
		>
			<h2 className="text-[13px] font-bold text-white/50 uppercase tracking-widest mb-5">
				Upload File
			</h2>

			{/* ── idle state ─────────────────────────────────────────────────── */}
			{status === 'idle' && (
				<div
					onDragOver={(e) => {
						e.preventDefault();
						setDragging(true);
					}}
					onDragLeave={() => setDragging(false)}
					onDrop={onDrop}
					onClick={() => inputRef.current?.click()}
					className="flex flex-col items-center justify-center rounded-2xl cursor-pointer transition-all py-12 px-6 text-center"
					style={{
						border: `2px dashed ${dragging ? 'rgba(99,102,241,0.6)' : 'rgba(255,255,255,0.09)'}`,
						background: dragging ? 'rgba(99,102,241,0.06)' : 'transparent',
						transform: dragging ? 'scale(1.01)' : 'scale(1)',
					}}
				>
					<input
						ref={inputRef}
						type="file"
						className="hidden"
						onChange={onFileChange}
						disabled={status !== 'idle'}
					/>
					<div
						className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
						style={{
							background: dragging
								? 'rgba(99,102,241,0.2)'
								: 'rgba(255,255,255,0.04)',
							border: '1px solid rgba(255,255,255,0.08)',
						}}
					>
						<CloudUpload
							className="w-6 h-6 transition-colors"
							style={{ color: dragging ? '#818cf8' : 'rgba(255,255,255,0.2)' }}
						/>
					</div>
					<p className="text-[14px] font-semibold text-white/60 mb-1.5">
						{dragging ? 'Drop it!' : 'Drag & drop or click to browse'}
					</p>
					<p className="text-[12px] text-white/25">
						PDF, Images, Video, ZIP · Max 100 MB · Direct to AWS S3
					</p>
					<button
						className="mt-5 px-6 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:opacity-90"
						style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
						onClick={(e) => {
							e.stopPropagation();
							inputRef.current?.click();
						}}
					>
						Choose File
					</button>
				</div>
			)}

			{/* ── uploading state ────────────────────────────────────────────── */}
			{status === 'uploading' && file && (
				<div className="space-y-5 py-4">
					<div
						className="flex items-center gap-4 p-4 rounded-xl"
						style={{
							background: 'rgba(255,255,255,0.04)',
							border: '1px solid rgba(255,255,255,0.07)',
						}}
					>
						<div
							className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
							style={{ background: 'rgba(99,102,241,0.12)' }}
						>
							<FileText className="w-5 h-5 text-indigo-400" />
						</div>
						<div className="flex-1 min-w-0">
							<p className="text-[13px] font-semibold text-white truncate">
								{file.name}
							</p>
							<p className="text-[11px] text-white/30 mt-0.5">
								{formatSize(file.size)}
							</p>
						</div>
						<Loader2 className="w-4 h-4 text-indigo-400 animate-spin flex-shrink-0" />
					</div>

					{/* Real progress bar from XHR */}
					<div>
						<div className="flex justify-between text-[11px] text-white/30 mb-2">
							<span>
								{progress < 100
									? 'Uploading directly to S3…'
									: 'Saving metadata…'}
							</span>
							<span className="font-mono">{Math.round(progress)}%</span>
						</div>
						<div
							className="h-1.5 rounded-full overflow-hidden"
							style={{ background: 'rgba(255,255,255,0.07)' }}
						>
							<div
								className="h-full rounded-full transition-all duration-150"
								style={{
									width: `${progress}%`,
									background: 'linear-gradient(90deg,#6366f1,#8b5cf6)',
								}}
							/>
						</div>
					</div>
				</div>
			)}

			{/* ── done state ─────────────────────────────────────────────────── */}
			{status === 'done' && file && (
				<div className="py-4 space-y-4">
					<div className="flex flex-col items-center py-6 text-center">
						<div
							className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
							style={{
								background: 'rgba(16,185,129,0.12)',
								border: '1px solid rgba(16,185,129,0.2)',
							}}
						>
							<CheckCircle2 className="w-7 h-7 text-emerald-400" />
						</div>
						<p className="text-[15px] font-bold text-white">Upload complete!</p>
						<p className="text-[12px] text-white/35 mt-1 max-w-[220px] truncate">
							{file.name}
						</p>
						<p className="text-[11px] text-emerald-400/70 mt-1">
							{formatSize(file.size)} stored on AWS S3
						</p>
					</div>
					<button
						onClick={reset}
						className="w-full py-3 rounded-xl text-[13px] font-semibold text-white transition-all hover:opacity-90"
						style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
					>
						Upload Another File
					</button>
				</div>
			)}

			{/* ── error state ────────────────────────────────────────────────── */}
			{status === 'error' && (
				<div className="py-4 space-y-4">
					<div className="flex flex-col items-center py-6 text-center">
						<div
							className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
							style={{
								background: 'rgba(239,68,68,0.1)',
								border: '1px solid rgba(239,68,68,0.2)',
							}}
						>
							<X className="w-7 h-7 text-red-400" />
						</div>
						<p className="text-[15px] font-bold text-white">Upload failed</p>
						<p className="text-[12px] text-red-400/70 mt-1 px-4">{errorMsg}</p>
					</div>
					<button
						onClick={reset}
						className="w-full py-3 rounded-xl text-[13px] font-semibold text-white/60 hover:text-white transition-all"
						style={{ border: '1px solid rgba(255,255,255,0.1)' }}
					>
						Try Again
					</button>
				</div>
			)}
		</div>
	);
}
