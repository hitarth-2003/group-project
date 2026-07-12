'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
	LayoutDashboard,
	Files,
	Upload,
	Share2,
	User,
	Settings,
	Cloud,
	LogOut,
	Database,
	RefreshCw,
	Shield,
	CloudCog,
} from 'lucide-react';

const mainNav = [
	{ label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
	{ label: 'My Files', href: '/dashboard/files', icon: Files },
	{ label: 'Upload', href: '/dashboard/upload', icon: Upload },
	{ label: 'Backups', href: '/dashboard/backups', icon: Database },
	{ label: 'Sync', href: '/dashboard/sync', icon: RefreshCw },
	{ label: 'Recovery', href: '/dashboard/recovery', icon: Shield },
	{ label: 'Cloud Providers', href: '/dashboard/cloud', icon: CloudCog },
	{ label: 'Shared', href: '/dashboard/shared', icon: Share2 },
];

const bottomItems = [
	{ label: 'Profile', href: '/dashboard/profile', icon: User },
	{ label: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export default function Sidebar() {
	const pathname = usePathname();
	const { data: session } = useSession();

	const isActive = (href: string) =>
		href === '/dashboard'
			? pathname === '/dashboard'
			: pathname.startsWith(href);

	return (
		<aside
			className="w-56 flex flex-col shrink-0 h-screen"
			style={{
				background: 'rgba(10,10,20,0.95)',
				borderRight: '1px solid rgba(255,255,255,0.06)',
			}}
		>
			<div
				className="flex items-center gap-2.5 px-5 py-5"
				style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
			>
				<div
					className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
					style={{ background: 'linear-gradient(135deg,#6366f1,#7c3aed)' }}
				>
					<Cloud className="w-3.5 h-3.5 text-white" />
				</div>
				<div>
					<span className="font-bold text-white text-[15px] tracking-tight block">
						CloudVault
					</span>
					<span className="text-[9px] text-white/25 uppercase tracking-wider">
						Storage &amp; Backup
					</span>
				</div>
			</div>

			<nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
				<p className="text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em] px-3 mb-3">
					Platform
				</p>
				{mainNav.map(({ label, href, icon: Icon }) => {
					const active = isActive(href);
					return (
						<Link
							key={href}
							href={href}
							className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all relative"
							style={{
								color: active ? '#fff' : 'rgba(255,255,255,0.4)',
								background: active ? 'rgba(99,102,241,0.12)' : 'transparent',
							}}
						>
							{active && (
								<span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-indigo-500" />
							)}
							<Icon
								className="w-4 h-4 shrink-0"
								style={{ color: active ? '#818cf8' : 'rgba(255,255,255,0.3)' }}
							/>
							{label}
						</Link>
					);
				})}

				<p className="text-[10px] font-semibold text-white/20 uppercase tracking-[0.15em] px-3 mb-3 mt-6">
					Account
				</p>
				{bottomItems.map(({ label, href, icon: Icon }) => {
					const active = isActive(href);
					return (
						<Link
							key={href}
							href={href}
							className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all relative"
							style={{
								color: active ? '#fff' : 'rgba(255,255,255,0.4)',
								background: active ? 'rgba(99,102,241,0.12)' : 'transparent',
							}}
						>
							{active && (
								<span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-indigo-500" />
							)}
							<Icon
								className="w-4 h-4 shrink-0"
								style={{ color: active ? '#818cf8' : 'rgba(255,255,255,0.3)' }}
							/>
							{label}
						</Link>
					);
				})}
			</nav>

			<div
				className="px-3 py-4"
				style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
			>
				<div className="flex items-center gap-3 px-2 mb-3">
					{session?.user?.image ? (
						<img
							src={session.user.image}
							alt="avatar"
							className="w-8 h-8 rounded-full object-cover shrink-0"
						/>
					) : (
						<div
							className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
							style={{ background: 'linear-gradient(135deg,#6366f1,#a78bfa)' }}
						>
							{session?.user?.name?.[0]?.toUpperCase() || 'U'}
						</div>
					)}
					<div className="min-w-0 flex-1">
						<p className="text-[13px] font-semibold text-white truncate">
							{session?.user?.name || 'User'}
						</p>
						<p className="text-[11px] text-white/30 truncate">
							{session?.user?.email || ''}
						</p>
					</div>
				</div>
				<button
					onClick={() => signOut({ callbackUrl: '/login' })}
					className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-red-400/70 hover:text-red-400 hover:bg-red-500/8 transition-all"
				>
					<LogOut className="w-4 h-4" />
					Sign out
				</button>
			</div>
		</aside>
	);
}
