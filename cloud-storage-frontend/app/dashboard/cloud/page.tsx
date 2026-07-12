'use client';

import { Cloud, CloudCog, CheckCircle2, Clock } from 'lucide-react';

const providers = [
	{
		id: 'aws',
		name: 'Amazon Web Services (S3)',
		status: 'active' as const,
		region: 'ap-south-1',
		desc: 'Primary storage — uploads, backups, and presigned access.',
	},
	{
		id: 'azure',
		name: 'Microsoft Azure Blob',
		status: 'planned' as const,
		region: '—',
		desc: 'Secondary cloud tier for multi-cloud redundancy (coming soon).',
	},
	{
		id: 'gcp',
		name: 'Google Cloud Storage',
		status: 'planned' as const,
		region: '—',
		desc: 'Geo-redundant archive storage (coming soon).',
	},
];

const panel = {
	background: 'rgba(255,255,255,0.025)',
	border: '1px solid rgba(255,255,255,0.07)',
};

export default function CloudProvidersPage() {
	return (
		<div className="max-w-3xl mx-auto space-y-6">
			<div>
				<h1 className="text-2xl font-bold text-white">Cloud Providers</h1>
				<p className="text-white/35 text-sm mt-1">
					Unified multi-cloud storage — manage primary and secondary cloud backends from one dashboard.
				</p>
			</div>

			<div className="space-y-4">
				{providers.map((p) => (
					<div key={p.id} className="rounded-2xl p-6" style={panel}>
						<div className="flex items-start justify-between gap-4">
							<div className="flex items-start gap-4">
								<div
									className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
									style={{
										background:
											p.status === 'active'
												? 'rgba(16,185,129,0.12)'
												: 'rgba(255,255,255,0.04)',
									}}
								>
									{p.status === 'active' ? (
										<Cloud className="w-6 h-6 text-emerald-400" />
									) : (
										<CloudCog className="w-6 h-6 text-white/25" />
									)}
								</div>
								<div>
									<p className="font-bold text-white">{p.name}</p>
									<p className="text-[12px] text-white/35 mt-1">{p.desc}</p>
									<p className="text-[11px] text-white/25 mt-2 font-mono">
										Region: {p.region}
									</p>
								</div>
							</div>
							<span
								className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold shrink-0"
								style={{
									background:
										p.status === 'active'
											? 'rgba(16,185,129,0.12)'
											: 'rgba(255,255,255,0.06)',
									color: p.status === 'active' ? '#34d399' : 'rgba(255,255,255,0.35)',
								}}
							>
								{p.status === 'active' ? (
									<CheckCircle2 className="w-3 h-3" />
								) : (
									<Clock className="w-3 h-3" />
								)}
								{p.status === 'active' ? 'Active' : 'Planned'}
							</span>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}
