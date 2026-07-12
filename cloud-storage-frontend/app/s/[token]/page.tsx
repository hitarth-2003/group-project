'use client';

import { useEffect, useState } from 'react';
import { Loader2, Download, AlertCircle } from 'lucide-react';

export default function PublicSharePage({ params }: { params: Promise<{ token: string }> }) {
	const [token, setToken] = useState<string | null>(null);
	const [status, setStatus] = useState<'loading' | 'error' | 'ready'>('loading');
	const [message, setMessage] = useState('Preparing your download…');
	const [fileName, setFileName] = useState('');
	const [downloadUrl, setDownloadUrl] = useState('');

	useEffect(() => {
		params.then((p) => setToken(p.token));
	}, [params]);

	useEffect(() => {
		if (!token) return;
		fetch(`/api/shared/public/${token}`)
			.then(async (res) => {
				const data = await res.json();
				if (!res.ok) throw new Error(data.error || 'Link unavailable');
				setFileName(data.fileName);
				setDownloadUrl(data.downloadUrl);
				setStatus('ready');
				window.location.href = data.downloadUrl;
			})
			.catch((e: Error) => {
				setStatus('error');
				setMessage(e.message || 'This shared link is invalid or expired.');
			});
	}, [token]);

	return (
		<div className="min-h-screen bg-[#07070f] flex items-center justify-center p-6">
			<div
				className="max-w-md w-full rounded-2xl p-8 text-center"
				style={{
					background: 'rgba(255,255,255,0.025)',
					border: '1px solid rgba(255,255,255,0.07)',
				}}
			>
				{status === 'loading' && (
					<>
						<Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto mb-4" />
						<p className="text-white/60 text-sm">{message}</p>
					</>
				)}
				{status === 'ready' && (
					<>
						<Download className="w-10 h-10 text-emerald-400 mx-auto mb-4" />
						<h1 className="text-lg font-bold text-white mb-2">Download started</h1>
						<p className="text-white/50 text-sm mb-4">{fileName}</p>
						<a
							href={downloadUrl}
							className="inline-flex px-5 py-2.5 rounded-xl text-[13px] font-semibold text-white"
							style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
						>
							Download again
						</a>
					</>
				)}
				{status === 'error' && (
					<>
						<AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-4" />
						<h1 className="text-lg font-bold text-white mb-2">Link unavailable</h1>
						<p className="text-white/50 text-sm">{message}</p>
					</>
				)}
			</div>
		</div>
	);
}
