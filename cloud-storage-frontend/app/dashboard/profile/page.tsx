'use client';

import { useSession, signOut } from 'next-auth/react';
import { User, Mail, Shield, LogOut, Camera } from 'lucide-react';

const card = {
	background: 'rgba(255,255,255,0.025)',
	border: '1px solid rgba(255,255,255,0.07)',
	borderRadius: '16px',
	padding: '24px',
};

export default function ProfilePage() {
	const { data: session } = useSession();
	const user = session?.user;

	return (
		<div className="max-w-3xl mx-auto space-y-5">
			<h1 className="text-2xl font-bold text-white">Profile</h1>

			{/* Avatar card */}
			<div
				style={card}
				className="flex items-center gap-6"
			>
				<div className="relative">
					<div
						className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold text-white"
						style={{ background: 'linear-gradient(135deg,#6366f1,#a78bfa)' }}
					>
						{user?.name?.[0]?.toUpperCase() || 'U'}
					</div>
					<button
						className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center"
						style={{
							background: '#1a1a2e',
							border: '1px solid rgba(255,255,255,0.15)',
						}}
					>
						<Camera className="w-4 h-4 text-white/60" />
					</button>
				</div>
				<div>
					<h2 className="text-xl font-bold text-white">
						{user?.name || 'User'}
					</h2>
					<p className="text-white/40 text-sm">{user?.email}</p>
					<span
						className="inline-flex items-center gap-1 mt-2 text-xs px-3 py-1 rounded-full font-medium"
						style={{
							background: 'rgba(99,102,241,0.12)',
							color: '#a5b4fc',
							border: '1px solid rgba(99,102,241,0.2)',
						}}
					>
						{user?.isGoogle ? 'Google account' : 'Standard account'}
					</span>
				</div>
			</div>

			{/* Info card */}
			<div style={card}>
				<h3 className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-5">
					Account details
				</h3>
				<div className="space-y-4">
					{[
						{ icon: User, label: 'Display name', value: user?.name || '—' },
						{ icon: Mail, label: 'Email address', value: user?.email || '—' },
						{
							icon: Shield,
							label: 'Auth method',
							value: user?.isGoogle ? 'Google OAuth 2.0' : 'JWT Credentials',
						},
					].map(({ icon: Icon, label, value }) => (
						<div
							key={label}
							className="flex items-center justify-between py-3"
							style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
						>
							<div className="flex items-center gap-3">
								<div
									className="w-8 h-8 rounded-lg flex items-center justify-center"
									style={{ background: 'rgba(255,255,255,0.04)' }}
								>
									<Icon className="w-4 h-4 text-white/40" />
								</div>
								<span className="text-sm text-white/40">{label}</span>
							</div>
							<span className="text-sm text-white font-medium">{value}</span>
						</div>
					))}
				</div>
			</div>

			{/* Danger zone */}
			<div style={{ ...card, borderColor: 'rgba(239,68,68,0.15)' }}>
				<h3 className="text-sm font-semibold text-red-400/70 uppercase tracking-widest mb-4">
					Danger zone
				</h3>
				<div className="flex items-center justify-between">
					<div>
						<p className="text-sm text-white/60 font-medium">Sign out</p>
						<p className="text-xs text-white/30 mt-0.5">
							End your current session
						</p>
					</div>
					<button
						onClick={() => signOut({ callbackUrl: '/login' })}
						className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-red-400 transition-all hover:bg-red-500/10"
						style={{ border: '1px solid rgba(239,68,68,0.2)' }}
					>
						<LogOut className="w-4 h-4" />
						Sign out
					</button>
				</div>
			</div>
		</div>
	);
}
