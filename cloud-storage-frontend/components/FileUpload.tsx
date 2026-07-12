'use client';

import { useState, useCallback } from 'react';
import { uploadFile } from '@/lib/api';
import { Upload, Loader2, CheckCircle2, CloudUpload } from 'lucide-react';

interface Props {
	onUploadSuccess?: () => void;
}

export default function FileUpload({ onUploadSuccess }: Props) {
	const [dragging, setDragging] = useState(false);
	const [uploading, setUploading] = useState(false);
	const [success, setSuccess] = useState(false);
	const [progress, setProgress] = useState(0);
	const [error, setError] = useState('');

	const handleUpload = async (file: File) => {
		setUploading(true);
		setError('');
		setSuccess(false);
		setProgress(0);

		// Fake progress for UX
		const interval = setInterval(() => {
			setProgress((p) => Math.min(p + Math.random() * 15, 85));
		}, 200);

		try {
			await uploadFile(file);
			clearInterval(interval);
			setProgress(100);
			setTimeout(() => {
				setSuccess(true);
				setUploading(false);
			}, 300);
			onUploadSuccess?.();
			setTimeout(() => {
				setSuccess(false);
				setProgress(0);
			}, 3000);
		} catch (err: any) {
			clearInterval(interval);
			setError(err.response?.data?.error || 'Upload failed. Try again.');
			setUploading(false);
			setProgress(0);
		}
	};

	const onDrop = useCallback((e: React.DragEvent) => {
		e.preventDefault();
		setDragging(false);
		const file = e.dataTransfer.files[0];
		if (file) handleUpload(file);
	}, []);

	return (
		<div className="mb-8">
			<label
				onDragOver={(e) => {
					e.preventDefault();
					setDragging(true);
				}}
				onDragLeave={() => setDragging(false)}
				onDrop={onDrop}
				className={`
          relative flex flex-col items-center justify-center w-full rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-300 overflow-hidden
          ${dragging ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]' : 'border-white/1 bg-white/2 hover:border-white/18 hover:bg-white/4'}
          ${uploading || success ? 'pointer-events-none' : ''}
        `}
				style={{ minHeight: '160px' }}
			>
				<input
					type="file"
					className="hidden"
					onChange={(e) => {
						const f = e.target.files?.[0];
						if (f) handleUpload(f);
						e.target.value = '';
					}}
					disabled={uploading}
				/>

				{/* Progress bar */}
				{(uploading || success) && (
					<div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/5">
						<div
							className="h-full bg-indigo-500 transition-all duration-300"
							style={{ width: `${progress}%` }}
						/>
					</div>
				)}

				<div className="flex flex-col items-center py-10 px-6 text-center">
					{uploading ? (
						<>
							<div className="w-12 h-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center mb-4">
								<Loader2 className="w-5 h-5 text-indigo-400 animate-spin" />
							</div>
							<p className="text-sm font-medium text-white/70">
								Uploading to S3...
							</p>
							<p className="text-xs text-white/30 mt-1 font-mono">
								{Math.round(progress)}%
							</p>
						</>
					) : success ? (
						<>
							<div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mb-4">
								<CheckCircle2 className="w-5 h-5 text-emerald-400" />
							</div>
							<p className="text-sm font-medium text-emerald-400">
								Upload complete!
							</p>
							<p className="text-xs text-white/30 mt-1">
								File stored in your vault
							</p>
						</>
					) : (
						<>
							<div
								className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all ${dragging ? 'bg-indigo-500/25 border-indigo-500/40' : 'bg-white/4 border border-white/10'}`}
							>
								<CloudUpload
									className={`w-5 h-5 transition-colors ${dragging ? 'text-indigo-300' : 'text-white/25'}`}
								/>
							</div>
							<p className="text-sm font-medium text-white/60">
								{dragging
									? 'Drop to upload'
									: 'Drag files here, or click to browse'}
							</p>
							<p className="text-xs text-white/25 mt-1.5">
								Any file type · Up to 100MB
							</p>
						</>
					)}
				</div>
			</label>

			{error && (
				<p className="text-red-400/80 text-xs mt-3 text-center bg-red-500/6 border border-red-500/15 rounded-xl py-2.5 px-4">
					{error}
				</p>
			)}
		</div>
	);
}
