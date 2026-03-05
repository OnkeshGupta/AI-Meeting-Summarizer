// src/app/page.js
// Landing page - shown to unauthenticated users

import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-ink-950 overflow-hidden">
      {/* Background grid pattern */}
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-40 pointer-events-none" />
      
      {/* Radial glow */}
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] 
                      bg-gradient-radial from-acid/5 via-transparent to-transparent 
                      pointer-events-none blur-3xl" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-acid rounded-lg flex items-center justify-center">
            <span className="text-ink-950 font-bold text-sm font-display">M</span>
          </div>
          <span className="font-display font-bold text-xl tracking-tight">MeetMind</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/auth/login" className="text-ink-300 hover:text-white transition-colors text-sm">
            Sign in
          </Link>
          <Link href="/auth/register" className="btn-primary text-sm py-2 px-4">
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-5xl mx-auto px-8 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 bg-acid/10 border border-acid/20 
                        rounded-full px-4 py-2 text-acid text-sm mb-8 animate-fade-in">
          <span className="w-2 h-2 bg-acid rounded-full animate-pulse-slow" />
          Powered by GPT-4o
        </div>

        <h1 className="font-display font-bold text-6xl md:text-7xl leading-tight mb-6 animate-slide-up">
          Meetings that{' '}
          <span className="text-gradient">actually</span>
          <br />move things forward
        </h1>

        <p className="text-ink-300 text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" 
           style={{ animationDelay: '0.1s' }}>
          Paste your transcript. Get an AI-powered summary, key discussion points, 
          action items, and decisions — in seconds.
        </p>

        <div className="flex items-center justify-center gap-4 animate-slide-up" 
             style={{ animationDelay: '0.2s' }}>
          <Link href="/auth/register" className="btn-primary text-base py-4 px-8 glow-acid">
            Start summarizing for free →
          </Link>
          <Link href="/auth/login" className="btn-secondary text-base py-4 px-8">
            Sign in
          </Link>
        </div>
      </section>

      {/* Feature grid */}
      <section className="relative z-10 max-w-6xl mx-auto px-8 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: '📋', title: 'Smart Summary', desc: 'Executive-level summaries that capture the essence of your meeting.' },
            { icon: '💡', title: 'Key Points', desc: 'The most important discussion points extracted automatically.' },
            { icon: '✅', title: 'Action Items', desc: 'Tasks, owners, and priorities identified and organized for you.' },
            { icon: '🎯', title: 'Decisions', desc: 'Every critical decision logged and clearly documented.' },
          ].map((feature, i) => (
            <div 
              key={feature.title}
              className="card p-6 hover:border-acid/30 transition-all duration-300 group"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="font-display font-semibold text-lg mb-2 group-hover:text-acid transition-colors">
                {feature.title}
              </h3>
              <p className="text-ink-300 text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Bottom */}
      <section className="relative z-10 max-w-3xl mx-auto px-8 pb-24 text-center">
        <div className="card p-12 border-glow">
          <h2 className="font-display font-bold text-4xl mb-4">
            Ready to transform your meetings?
          </h2>
          <p className="text-ink-300 mb-8">Join teams using MeetMind to stay aligned and move faster.</p>
          <Link href="/auth/register" className="btn-primary text-lg py-4 px-10 glow-acid inline-block">
            Create free account
          </Link>
        </div>
      </section>
    </main>
  );
}