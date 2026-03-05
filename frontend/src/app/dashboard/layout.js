// src/app/dashboard/layout.js
'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';

const navLinks = [
  { href: '/dashboard', label: 'Overview', icon: '◉' },
  { href: '/dashboard/meetings/new', label: 'New Meeting', icon: '+' },
];

export default function DashboardLayout({ children }) {
  const { user, loading, logout, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [loading, isAuthenticated, router]);

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen bg-ink-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-acid border-t-transparent rounded-full animate-spin" />
          <p className="text-ink-300 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-ink-950 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-ink-900 border-r border-ink-700 flex flex-col fixed left-0 top-0 h-full z-20">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-ink-700">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-acid rounded-lg flex items-center justify-center flex-shrink-0">
              <span className="text-ink-950 font-bold font-display">M</span>
            </div>
            <span className="font-display font-bold text-lg tracking-tight">MeetMind</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navLinks.map(link => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${isActive 
                    ? 'bg-acid/10 text-acid border border-acid/20' 
                    : 'text-ink-300 hover:bg-ink-700 hover:text-white'
                  }`}
              >
                <span className={`w-6 h-6 flex items-center justify-center rounded-lg text-xs
                  ${isActive ? 'bg-acid text-ink-950' : 'bg-ink-700'}`}>
                  {link.icon}
                </span>
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* User info + logout */}
        <div className="px-4 py-4 border-t border-ink-700">
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-acid/20 rounded-full flex items-center justify-center text-acid text-sm font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-ink-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full text-left text-xs text-ink-400 hover:text-red-400 transition-colors px-3 py-2 rounded-lg hover:bg-red-500/5"
          >
            Sign out →
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <main className="flex-1 ml-64 min-h-screen">
        <div className="max-w-6xl mx-auto px-8 py-8">
          {children}
        </div>
      </main>
    </div>
  );
}