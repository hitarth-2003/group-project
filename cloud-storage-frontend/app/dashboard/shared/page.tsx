'use client';

import { useCallback, useEffect, useState } from 'react';
import { listSharedLinks, deleteSharedLink } from '@/lib/api';
import ShareLinkModal from '@/components/ShareLinkModal';
import {
	Link2,
	Copy,
	Clock,
	Trash2,
	Plus,
	CheckCircle2,
	Loader2,
} from 'lucide-react';

interface SharedLink {
	id: number;
	token: string;
	fileId: number;
	fileName: string;
	createdAt: string;
	expiresAt: string | null;
	views: number;
}

const panel = {
	background: 'rgba(255,255,255,0.025)',
	border: '1px solid rgba(255,255,255,0.07)',
	borderRadius: '16px',
};

function relDate(d: string) {
	return new Date(d).toLocaleDateString('en-IN', {
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	});
}

function shareUrl(token: string) {
	if (typeof window === 'undefined') return `/s/${token}`;
	return `${window.location.origin}/s/${token}`;
}

export default function SharedPage() {
	const [links, setLinks] = useState<SharedLink[]>([]);
	const [loading, setLoading] = useState(true);
	const [copied, setCopied] = useState<number | null>(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [toast, setToast] = useState<string | null>(null);

	const load = useCallback(async () => {
		try {
			const res = await listSharedLinks();
			setLinks(res.data);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		load();
	}, [load]);

	const copyLink = async (link: SharedLink) => {
		await navigator.clipboard.writeText(shareUrl(link.token));
		setCopied(link.id);
		setTimeout(() => setCopied(null), 2000);
	};

	const removeLink = async (id: number) => {
		if (
			!confirm(
				'Remove this shared link? Anyone with the link will lose access.',
			)
		)
			return;
		await deleteSharedLink(id);
		await load();
	};

	const isExpired = (l: SharedLink) =>
		l.expiresAt ? new Date(l.expiresAt) < new Date() : false;

	if (loading) {
		return (
			<div className="flex justify-center py-24">
				<Loader2 className="w-6 h-6 text-indigo-400 animate-spin" />
			</div>
		);
	}

	return (
		<div className="max-w-4xl mx-auto space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-2xl font-bold text-white">Shared Files</h1>
					<p className="text-white/35 text-sm mt-1">
						{links.length} active shared link{links.length !== 1 ? 's' : ''}
					</p>
				</div>
				<button
					onClick={() => setModalOpen(true)}
					className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:opacity-90"
					style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
				>
					<Plus className="w-4 h-4" />
					Create link
				</button>
			</div>

			{toast && (
				<div
					className="px-4 py-3 rounded-xl text-[13px] text-emerald-400"
					style={{
						background: 'rgba(16,185,129,0.1)',
						border: '1px solid rgba(16,185,129,0.2)',
					}}
				>
					{toast}
				</div>
			)}

			<div
				className="flex items-start gap-3 px-5 py-4 rounded-xl"
				style={{
					background: 'rgba(99,102,241,0.06)',
					border: '1px solid rgba(99,102,241,0.15)',
				}}
			>
				<Link2 className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
				<p className="text-[13px] text-white/50 leading-relaxed">
					Shared links let anyone with the URL download your file via a secure
					presigned S3 URL. Set expiry dates and revoke access at any time.
				</p>
			</div>

			{links.length === 0 ? (
				<div
					style={panel}
					className="flex flex-col items-center py-20 text-center"
				>
					<Link2 className="w-10 h-10 text-white/8 mb-3" />
					<p className="text-[13px] text-white/25">No shared links yet</p>
					<p className="text-[11px] text-white/15 mt-1">
						Create a link from here or from My Files
					</p>
				</div>
			) : (
				<div className="space-y-3">
					{links.map((link) => {
						const expired = isExpired(link);
						const url = shareUrl(link.token);
						return (
							<div
								key={link.id}
								style={{ ...panel, padding: '20px 24px' }}
								className="flex items-center gap-5"
							>
								<div
									className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
									style={{
										background: expired
											? 'rgba(239,68,68,0.1)'
											: 'rgba(99,102,241,0.1)',
									}}
								>
									<Link2
										className="w-5 h-5"
										style={{ color: expired ? '#f87171' : '#818cf8' }}
									/>
								</div>

								<div className="flex-1 min-w-0">
									<div className="flex items-center gap-2 mb-1">
										<p className="text-[14px] font-semibold text-white/80 truncate">
											{link.fileName}
										</p>
										{expired && (
											<span
												className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
												style={{
													background: 'rgba(239,68,68,0.12)',
													color: '#f87171',
													border: '1px solid rgba(239,68,68,0.2)',
												}}
											>
												Expired
											</span>
										)}
									</div>
									<p className="text-[12px] font-mono text-white/30 truncate">
										{url}
									</p>
									<div className="flex items-center gap-4 mt-1.5">
										<span className="text-[11px] text-white/25 flex items-center gap-1">
											<Clock className="w-3 h-3" />
											Created {relDate(link.createdAt)}
										</span>
										{link.expiresAt && (
											<span
												className="text-[11px] flex items-center gap-1"
												style={{
													color: expired ? '#f87171' : 'rgba(255,255,255,0.25)',
												}}
											>
												<Clock className="w-3 h-3" />
												{expired ? 'Expired' : 'Expires'}{' '}
												{relDate(link.expiresAt)}
											</span>
										)}
										<span className="text-[11px] text-white/25">
											{link.views} views
										</span>
									</div>
								</div>

								<div className="flex items-center gap-2 flex-shrink-0">
									<button
										onClick={() => copyLink(link)}
										className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-all"
										style={{
											background:
												copied === link.id
													? 'rgba(16,185,129,0.1)'
													: 'rgba(255,255,255,0.05)',
											border: `1px solid ${copied === link.id ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.1)'}`,
											color:
												copied === link.id
													? '#34d399'
													: 'rgba(255,255,255,0.5)',
										}}
									>
										{copied === link.id ? (
											<CheckCircle2 className="w-3.5 h-3.5" />
										) : (
											<Copy className="w-3.5 h-3.5" />
										)}
										{copied === link.id ? 'Copied!' : 'Copy'}
									</button>
									<button
										onClick={() => removeLink(link.id)}
										className="w-8 h-8 rounded-lg flex items-center justify-center text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-all"
									>
										<Trash2 className="w-3.5 h-3.5" />
									</button>
								</div>
							</div>
						);
					})}
				</div>
			)}

			<ShareLinkModal
				open={modalOpen}
				onClose={() => setModalOpen(false)}
				onCreated={(url) => {
					setToast(`Link created and copied: ${url}`);
					setTimeout(() => setToast(null), 4000);
					load();
				}}
			/>
		</div>
	);
}
