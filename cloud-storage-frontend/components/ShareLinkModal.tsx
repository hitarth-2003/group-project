'use client';

import { useEffect, useState } from 'react';
import { listFiles, createSharedLink } from '@/lib/api';
import { Loader2, X, Link2, ChevronDown } from 'lucide-react';

interface FileItem {
	id: number;
	fileName: string;
}

interface Props {
	open: boolean;
	onClose: () => void;
	onCreated?: (url: string) => void;
	defaultFileId?: number;
}

export default function ShareLinkModal({
	open,
	onClose,
	onCreated,
	defaultFileId,
}: Props) {
	const [files, setFiles] = useState<FileItem[]>([]);
	const [fileId, setFileId] = useState<number | ''>(defaultFileId ?? '');
	const [expiresInDays, setExpiresInDays] = useState<number | ''>(7);
	const [loading, setLoading] = useState(false);
	const [creating, setCreating] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [isOpen, setIsOpen] = useState(false);

	useEffect(() => {
		if (!open) return;
		setError(null);
		setFileId(defaultFileId ?? '');
		setLoading(true);
		listFiles()
			.then((r) => setFiles(r.data))
			.catch(() => setError('Could not load files'))
			.finally(() => setLoading(false));
	}, [open, defaultFileId]);

	if (!open) return null;

	const selectedFile = files.find((f) => f.id === fileId);

	const handleCreate = async () => {
		if (!fileId) {
			setError('Select a file to share');
			return;
		}
		setCreating(true);
		setError(null);
		try {
			const res = await createSharedLink({
				fileId: Number(fileId),
				expiresInDays: expiresInDays === '' ? undefined : Number(expiresInDays),
			});
			const url = `${window.location.origin}/s/${res.data.token}`;
			await navigator.clipboard.writeText(url);
			onCreated?.(url);
			onClose();
		} catch {
			setError('Failed to create share link');
		} finally {
			setCreating(false);
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div
				className="absolute inset-0 bg-black/60 backdrop-blur-sm"
				onClick={onClose}
			/>
			<div
				className="relative w-full max-w-md rounded-2xl p-6"
				style={{
					background: 'rgba(13,13,26,0.98)',
					border: '1px solid rgba(255,255,255,0.1)',
				}}
			>
				<div className="flex items-center justify-between mb-5">
					<div className="flex items-center gap-2">
						<Link2 className="w-5 h-5 text-indigo-400" />
						<h2 className="text-[15px] font-bold text-white">
							Create share link
						</h2>
					</div>
					<button
						onClick={onClose}
						className="text-white/30 hover:text-white/60 transition-colors"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				{loading ? (
					<div className="flex justify-center py-10">
						<Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
					</div>
				) : (
					<div className="space-y-4">
						<div>
							<label className="text-[11px] text-white/35 uppercase tracking-wider mb-2 block">
								File
							</label>

							{/* Custom Dropdown */}
							<div className="relative">
								<button
									type="button"
									onClick={() => setIsOpen(!isOpen)}
									className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-[13px] flex items-center justify-between hover:bg-white/10 transition-colors"
								>
									<span
										className={selectedFile ? 'text-white' : 'text-white/30'}
									>
										{selectedFile ? selectedFile.fileName : 'Select a file...'}
									</span>
									<ChevronDown
										className={`w-4 h-4 text-white/30 transition-transform ${isOpen ? 'rotate-180' : ''}`}
									/>
								</button>

								{isOpen && (
									<>
										<div
											className="fixed inset-0 z-40"
											onClick={() => setIsOpen(false)}
										/>
										<div
											className="absolute z-50 w-full mt-1 rounded-xl overflow-hidden"
											style={{
												background: '#1a1a2e',
												border: '1px solid rgba(255,255,255,0.1)',
												boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
											}}
										>
											<div className="max-h-60 overflow-y-auto">
												<button
													onClick={() => {
														setFileId('');
														setIsOpen(false);
													}}
													className="w-full px-4 py-2.5 text-[13px] text-white/30 hover:bg-white/5 transition-colors text-left"
												>
													Select a file...
												</button>
												{files.map((f) => (
													<button
														key={f.id}
														onClick={() => {
															setFileId(f.id);
															setIsOpen(false);
														}}
														className={`w-full px-4 py-2.5 text-[13px] text-white hover:bg-white/5 transition-colors text-left ${
															fileId === f.id
																? 'bg-indigo-500/10 text-indigo-400'
																: ''
														}`}
													>
														{f.fileName}
													</button>
												))}
											</div>
										</div>
									</>
								)}
							</div>
						</div>

						<div>
							<label className="text-[11px] text-white/35 uppercase tracking-wider mb-2 block">
								Expires in (days, optional)
							</label>
							<input
								type="number"
								min={0}
								max={365}
								value={expiresInDays}
								onChange={(e) =>
									setExpiresInDays(
										e.target.value === '' ? '' : Number(e.target.value),
									)
								}
								placeholder="0 = never expires"
								className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-[13px] outline-none focus:border-indigo-400/50 transition-colors placeholder:text-white/20"
							/>
						</div>

						{error && <p className="text-[12px] text-red-400">{error}</p>}

						<button
							onClick={handleCreate}
							disabled={creating || !fileId}
							className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[13px] font-bold text-white disabled:opacity-50 hover:opacity-90 transition-opacity"
							style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
						>
							{creating ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								<Link2 className="w-4 h-4" />
							)}
							Create &amp; copy link
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
