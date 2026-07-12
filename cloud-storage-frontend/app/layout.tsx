import { SessionProvider } from 'next-auth/react';
import { auth } from '@/auth';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
	title: 'CloudVault — Unified Multi-Cloud Storage & Backup',
	description:
		'Secure file storage, automated backups, cloud sync, and disaster recovery through a centralized dashboard. Built with Next.js, Spring Boot, and AWS.',
};

export default async function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const session = await auth();
	return (
		<html
			lang="en"
			suppressHydrationWarning
		>
			<body
				className="bg-[#07070f] text-white antialiased"
				suppressHydrationWarning
			>
				<SessionProvider session={session}>{children}</SessionProvider>
			</body>
		</html>
	);
}
