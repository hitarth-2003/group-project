import Link from 'next/link';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import {
	ArrowRight,
	Cloud,
	Database,
	RefreshCw,
	Shield,
	HardDrive,
} from 'lucide-react';

export default async function HomePage() {
	const session = await auth();
	if (session) redirect('/dashboard');

	return (
		<div className="min-h-screen bg-[#07070f] text-white">
			<nav className="flex items-center justify-between px-10 py-5 border-b border-white/[0.05]">
				<div className="flex items-center gap-2.5 font-bold text-lg">
					<div
						className="w-8 h-8 rounded-lg flex items-center justify-center"
						style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
					>
						<Cloud className="w-4 h-4 text-white" />
					</div>
					CloudVault
				</div>
				<div className="flex items-center gap-3">
					<Link
						href="/login"
						className="text-sm text-white/50 hover:text-white px-4 py-2 transition-colors"
					>
						Sign in
					</Link>
					<Link
						href="/register"
						className="text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all hover:opacity-90"
						style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
					>
						Get started free
					</Link>
				</div>
			</nav>

			<section className="text-center py-24 px-6 relative overflow-hidden">
				<div
					className="absolute inset-0 pointer-events-none"
					style={{
						background:
							'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(99,102,241,0.12) 0%, transparent 75%)',
					}}
				/>
				<div
					className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-8"
					style={{
						background: 'rgba(99,102,241,0.1)',
						border: '1px solid rgba(99,102,241,0.25)',
						color: '#a5b4fc',
					}}
				>
					<span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse inline-block" />
					Next.js · Spring Boot · AWS
				</div>
				<h1
					className="text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05] mb-6 max-w-4xl mx-auto"
					style={{
						background:
							'linear-gradient(135deg, #fff 50%, rgba(255,255,255,0.45))',
						WebkitBackgroundClip: 'text',
						WebkitTextFillColor: 'transparent',
					}}
				>
					Unified Multi-Cloud Storage &amp; Backup Platform
				</h1>
				<p className="text-lg text-white/40 max-w-2xl mx-auto mb-10 leading-relaxed">
					Securely store, manage, synchronize, and back up your files through one
					centralized dashboard. Schedule automated backups, monitor storage,
					restore lost data, and protect your organization with enterprise-grade
					AWS cloud services.
				</p>
				<div className="flex items-center justify-center gap-4">
					<Link
						href="/register"
						className="flex items-center gap-2 px-7 py-4 rounded-xl font-bold text-base transition-all hover:-translate-y-1"
						style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
					>
						Open dashboard <ArrowRight className="w-4 h-4" />
					</Link>
					<Link
						href="/login"
						className="px-7 py-4 rounded-xl font-semibold text-base text-white/60 hover:text-white transition-colors"
						style={{ border: '1px solid rgba(255,255,255,0.1)' }}
					>
						Sign in
					</Link>
				</div>
			</section>

			<section className="max-w-5xl mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
				{[
					{
						icon: HardDrive,
						color: '#818cf8',
						bg: 'rgba(99,102,241,0.1)',
						title: 'Centralized Storage',
						desc: 'Upload, organize, and access files from a single secure cloud dashboard.',
					},
					{
						icon: Database,
						color: '#34d399',
						bg: 'rgba(16,185,129,0.1)',
						title: 'Automated Backups',
						desc: 'Schedule daily or weekly snapshots to AWS S3 with one-click manual runs.',
					},
					{
						icon: RefreshCw,
						color: '#fbbf24',
						bg: 'rgba(245,158,11,0.1)',
						title: 'Sync & Recovery',
						desc: 'Keep data synchronized across devices and restore files from trash or backups.',
					},
					{
						icon: Shield,
						color: '#f472b6',
						bg: 'rgba(236,72,153,0.1)',
						title: 'Secure Access',
						desc: 'JWT authentication, encrypted transport, and role-based cloud access control.',
					},
				].map(({ icon: Icon, color, bg, title, desc }) => (
					<div
						key={title}
						className="rounded-2xl p-6 transition-all hover:-translate-y-1"
						style={{
							background: 'rgba(255,255,255,0.025)',
							border: '1px solid rgba(255,255,255,0.07)',
						}}
					>
						<div
							className="w-10 h-10 rounded-xl flex items-center justify-center mb-5"
							style={{ background: bg }}
						>
							<Icon className="w-5 h-5" style={{ color }} />
						</div>
						<h3 className="text-base font-bold text-white mb-2">{title}</h3>
						<p className="text-sm text-white/40 leading-relaxed">{desc}</p>
					</div>
				))}
			</section>
		</div>
	);
}
