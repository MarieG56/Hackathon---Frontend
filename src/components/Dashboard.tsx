import Link from "next/link";
import Navbar from "./Navbar";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-4">
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        </header>
        
        {/* Dashboard content will go here */}
      </main>
    </div>
  );
}
