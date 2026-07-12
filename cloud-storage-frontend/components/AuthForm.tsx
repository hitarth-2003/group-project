// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import Link from 'next/link';
// import { login, register } from '@/lib/api';
// import { Loader2, AlertCircle, HardDrive, ArrowRight } from 'lucide-react';

// interface Props {
// 	mode: 'login' | 'register';
// }

// const inputClass =
// 	'w-full bg-white/6 border border-white/12 rounded-xl px-4 py-3 text-sm text-white placeholder-white/25 outline-none transition-all duration-200 focus:border-indigo-500/60 focus:bg-indigo-500/8 focus:ring-2 focus:ring-indigo-500/10';

// const btnClass =
// 	'w-full bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2';

// export default function AuthForm({ mode }: Props) {
// 	const router = useRouter();
// 	const [form, setForm] = useState({ username: '', email: '', password: '' });
// 	const [loading, setLoading] = useState(false);
// 	const [error, setError] = useState('');

// 	const handleSubmit = async (e: React.FormEvent) => {
// 		e.preventDefault();
// 		setLoading(true);
// 		setError('');
// 		try {
// 			if (mode === 'register') {
// 				await register(form);
// 				router.push('/login?registered=true');
// 			} else {
// 				await login({ username: form.username, password: form.password });
// 				router.push('/dashboard');
// 			}
// 		} catch (err: any) {
// 			setError(
// 				err.response?.data?.error ||
// 					err.response?.data ||
// 					'Something went wrong',
// 			);
// 		} finally {
// 			setLoading(false);
// 		}
// 	};

// 	return (
// 		<div className="min-h-screen bg-[#080810] flex items-center justify-center p-4 relative overflow-hidden">
// 			{/* Ambient blobs */}
// 			<div
// 				className="absolute top-[-20%] left-[30%] w-[700px] h-[700px] rounded-full pointer-events-none"
// 				style={{
// 					background:
// 						'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
// 				}}
// 			/>
// 			<div
// 				className="absolute bottom-[-10%] right-[20%] w-[500px] h-[500px] rounded-full pointer-events-none"
// 				style={{
// 					background:
// 						'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
// 				}}
// 			/>

// 			{/* Grid overlay */}
// 			<div
// 				className="absolute inset-0 pointer-events-none opacity-40"
// 				style={{
// 					backgroundImage:
// 						'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
// 					backgroundSize: '60px 60px',
// 				}}
// 			/>

// 			<div className="relative w-full max-w-[400px]">
// 				{/* Logo */}
// 				<div className="flex flex-col items-center mb-10">
// 					<div className="relative mb-4">
// 						<div
// 							className="absolute inset-0 rounded-2xl"
// 							style={{
// 								background: 'rgba(99,102,241,0.25)',
// 								filter: 'blur(16px)',
// 							}}
// 						/>
// 						<div
// 							className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
// 							style={{
// 								background:
// 									'linear-gradient(135deg, rgba(99,102,241,0.35), rgba(139,92,246,0.2))',
// 								border: '1px solid rgba(99,102,241,0.4)',
// 							}}
// 						>
// 							<HardDrive className="w-7 h-7 text-indigo-300" />
// 						</div>
// 					</div>
// 					<h1 className="text-2xl font-bold tracking-tight text-white">
// 						CloudVault
// 					</h1>
// 					<p className="text-[11px] text-white/30 mt-1.5 font-mono tracking-[0.25em] uppercase">
// 						Secure File Storage
// 					</p>
// 				</div>

// 				{/* Card */}
// 				<div
// 					className="rounded-2xl p-8"
// 					style={{
// 						background: 'rgba(14, 14, 26, 0.85)',
// 						backdropFilter: 'blur(24px)',
// 						WebkitBackdropFilter: 'blur(24px)',
// 						border: '1px solid rgba(255,255,255,0.08)',
// 						boxShadow:
// 							'0 32px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
// 					}}
// 				>
// 					<div className="mb-6">
// 						<h2 className="text-lg font-semibold text-white">
// 							{mode === 'login' ? 'Sign in to your vault' : 'Create your vault'}
// 						</h2>
// 						<p className="text-sm text-white/35 mt-1">
// 							{mode === 'login'
// 								? 'Enter your credentials to continue'
// 								: 'Set up your account in seconds'}
// 						</p>
// 					</div>

// 					{error && (
// 						<div
// 							className="flex items-start gap-3 rounded-xl px-4 py-3 mb-5 text-sm text-red-400"
// 							style={{
// 								background: 'rgba(239,68,68,0.08)',
// 								border: '1px solid rgba(239,68,68,0.2)',
// 							}}
// 						>
// 							<AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
// 							<span>{error}</span>
// 						</div>
// 					)}

// 					<form
// 						onSubmit={handleSubmit}
// 						className="space-y-4"
// 					>
// 						<div>
// 							<label className="block text-[11px] font-semibold text-white/40 mb-2 tracking-[0.15em] uppercase">
// 								Username
// 							</label>
// 							<input
// 								type="text"
// 								required
// 								value={form.username}
// 								onChange={(e) => setForm({ ...form, username: e.target.value })}
// 								placeholder="johndoe"
// 								className={inputClass}
// 							/>
// 						</div>

// 						{mode === 'register' && (
// 							<div>
// 								<label className="block text-[11px] font-semibold text-white/40 mb-2 tracking-[0.15em] uppercase">
// 									Email
// 								</label>
// 								<input
// 									type="email"
// 									required
// 									value={form.email}
// 									onChange={(e) => setForm({ ...form, email: e.target.value })}
// 									placeholder="john@example.com"
// 									className={inputClass}
// 								/>
// 							</div>
// 						)}

// 						<div>
// 							<label className="block text-[11px] font-semibold text-white/40 mb-2 tracking-[0.15em] uppercase">
// 								Password
// 							</label>
// 							<input
// 								type="password"
// 								required
// 								value={form.password}
// 								onChange={(e) => setForm({ ...form, password: e.target.value })}
// 								placeholder="••••••••"
// 								className={inputClass}
// 							/>
// 						</div>

// 						<button
// 							type="submit"
// 							disabled={loading}
// 							className={`${btnClass} mt-2 group`}
// 						>
// 							{loading ? (
// 								<>
// 									<Loader2 className="w-4 h-4 animate-spin" /> Processing...
// 								</>
// 							) : (
// 								<>
// 									{mode === 'login' ? 'Sign in' : 'Create account'}
// 									<ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
// 								</>
// 							)}
// 						</button>
// 					</form>

// 					<div
// 						className="mt-6 pt-5 text-center"
// 						style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
// 					>
// 						<p className="text-sm text-white/30">
// 							{mode === 'login'
// 								? "Don't have an account? "
// 								: 'Already have an account? '}
// 							<Link
// 								href={mode === 'login' ? '/register' : '/login'}
// 								className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
// 							>
// 								{mode === 'login' ? 'Register' : 'Sign in'}
// 							</Link>
// 						</p>
// 					</div>
// 				</div>

// 				<p className="text-center text-[11px] text-white/15 mt-5 font-mono tracking-wider">
// 					End-to-end encrypted · Powered by AWS S3
// 				</p>
// 			</div>
// 		</div>
// 	);
// }
