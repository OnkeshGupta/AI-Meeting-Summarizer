// src/app/layout.js
import { Inter, Syne, JetBrains_Mono } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/lib/auth';
import './globals.css';

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const syne = Syne({ 
  subsets: ['latin'],
  variable: '--font-syne',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata = {
  title: 'MeetMind — AI Meeting Summarizer',
  description: 'Transform your meeting transcripts into actionable summaries, key points, and decision logs powered by AI.',
  keywords: 'meeting summarizer, AI, productivity, transcripts, action items',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${syne.variable} ${jetbrains.variable}`}>
      <body className="bg-ink-950 text-white antialiased">
        <AuthProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#1a1a3a',
                color: '#fff',
                border: '1px solid rgba(168,255,62,0.2)',
                fontFamily: 'var(--font-inter)',
              },
              success: {
                iconTheme: { primary: '#a8ff3e', secondary: '#0d0d22' },
              },
              error: {
                iconTheme: { primary: '#ff4444', secondary: '#fff' },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}