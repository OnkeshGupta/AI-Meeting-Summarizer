// src/app/auth/layout.js
export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 bg-grid-pattern bg-grid opacity-30 pointer-events-none" />
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] 
                      bg-gradient-radial from-acid/8 via-transparent to-transparent 
                      pointer-events-none blur-3xl" />
      
      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-acid rounded-xl flex items-center justify-center">
            <span className="text-ink-950 font-bold font-display text-lg">M</span>
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">MeetMind</span>
        </div>
        
        {children}
      </div>
    </div>
  );
}