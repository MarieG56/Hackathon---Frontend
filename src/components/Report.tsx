import Navbar from "./Navbar";

export default function Report() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold mb-4 text-white">Report</h1>
        <p className="text-zinc-400">View your reports here.</p>
      </main>
    </div>
  );
}
