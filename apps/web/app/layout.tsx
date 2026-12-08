import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'MarketSphere — Discover better', description: 'A modern multi-vendor marketplace demo.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
