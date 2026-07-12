'use client';

import { useRouter } from 'next/navigation';
import { logout } from '@/lib/api';
import { HardDrive, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface Props {
	username?: string;
	totalFiles?: number;
}

export default function Navbar({ username, totalFiles }: Props) {
	const router = useRouter();
	const [showMenu, setShowMenu] = useState(false);

	const handleLogout = () => {
		logout();
		router.push('/login');
	};

	return (
		<nav className="glass border-b border-white/6 sticky top-0 z-50">
			<div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
				{/* Brand */}
				<div className="flex items-center gap-3">
					<div className="w-8 h-8 bg-indigo-500/20 rounded-lg border border-indigo-500/30 flex items-center justify-center">
						<HardDrive className="w-4 h-4 text-indigo-400" />
					</div>
					<div>
						<span className="font-bold text-white tracking-tight">
							CloudVault
						</span>
						{totalFiles !== undefined && (
							<span className="ml-2 text-xs bg-white/6 border border-white/10 text-white/40 px-2 py-0.5 rounded-full font-mono">
								{totalFiles} files
							</span>
						)}
					</div>
				</div>

				{/* User menu */}
				<div className="relative">
					<button
						onClick={() => setShowMenu(!showMenu)}
						className="flex items-center gap-2.5 bg-white/4 hover:bg-white/[0.07] border border-white/10 rounded-xl px-3.5 py-2 transition-all"
					>
						<div className="w-6 h-6 rounded-lg bg-indigo-500/25 border border-indigo-500/30 flex items-center justify-center">
							<span className="text-[10px] font-bold text-indigo-300 uppercase">
								{username?.[0] || 'U'}
							</span>
						</div>
						<span className="text-sm text-white/70 font-medium">
							{username}
						</span>
						<ChevronDown className="w-3.5 h-3.5 text-white/30" />
					</button>

					{showMenu && (
						<div className="absolute right-0 top-full mt-2 w-48 glass border border-white/10 rounded-xl shadow-2xl shadow-black/50 overflow-hidden">
							<div className="px-4 py-3 border-b border-white/6">
								<p className="text-xs text-white/35">Signed in as</p>
								<p className="text-sm text-white/80 font-medium truncate">
									{username}
								</p>
							</div>
							<button
								onClick={handleLogout}
								className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-red-400/80 hover:text-red-400 hover:bg-red-500/6 transition-all"
							>
								<LogOut className="w-4 h-4" />
								Sign out
							</button>
						</div>
					)}
				</div>
			</div>
		</nav>
	);
}
