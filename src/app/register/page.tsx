import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4 sm:p-8 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800 relative">
      
      {/* Brand Logo & Name */}
      <header className="absolute top-6 left-6 sm:top-10 sm:left-10 flex items-center gap-3 select-none">
        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-white/10" aria-hidden="true">
          {/* A modern lightning bolt/energy icon as a placeholder logo */}
          <svg className="w-6 h-6 text-zinc-950" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
          </svg>
        </div>
        <span className="text-xl font-bold tracking-wide text-white">CGV Analyzer</span>
      </header>

      <main 
        className="w-full max-w-md bg-zinc-900/50 backdrop-blur-xl border border-zinc-800/80 rounded-3xl p-8 sm:p-10 shadow-2xl"
        aria-live="polite"
      >
        <Suspense
          fallback={
            <div className="flex min-h-[200px] items-center justify-center text-sm text-zinc-500">
              Chargement…
            </div>
          }
        >
          <AuthForm mode="register" />
        </Suspense>
      </main>
    </div>
  );
}
