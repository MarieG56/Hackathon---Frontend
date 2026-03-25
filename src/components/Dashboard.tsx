"use client";

import Link from "next/link";
import Navbar from "./Navbar";

// Mock data for dashboard stats
const mockDashboardData = {
  totalSites: 6,
  averageScore: 68,
  lastReport: {
    name: "Cdiscount",
    url: "https://clients.cdiscount.com/Simple/Cgv.aspx",
    score: 45,
    date: "25/03/2026",
    id: 2
  },
  bestRating: {
    name: "Netflix",
    score: 85,
    id: 4
  },
  worstRating: {
    name: "Cdiscount",
    score: 45,
    id: 2
  },
  recentAnalyses: [
    { id: 2, name: "Cdiscount", score: 45, date: "25/03/2026" },
    { id: 1, name: "Amazon", score: 60, date: "24/03/2026" },
    { id: 5, name: "Spotify", score: 72, date: "20/03/2026" },
    { id: 6, name: "Dropbox", score: 68, date: "18/03/2026" },
  ]
};

export default function Dashboard() {
  const getScoreColor = (score: number) => {
    if (score >= 76) return "text-green-400";
    if (score >= 50) return "text-orange-400";
    return "text-red-400";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 76) return "bg-green-500/10 border-green-500/20";
    if (score >= 50) return "bg-orange-500/10 border-orange-500/20";
    return "bg-red-500/10 border-red-500/20";
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header */}
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">Tableau de bord</h1>
          <p className="text-zinc-400">Aperçu de vos analyses de CGV</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          
          {/* Total Sites Analyzed */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 hover:bg-zinc-900/60 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-zinc-400">Sites analysés</h3>
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path>
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-white">{mockDashboardData.totalSites}</p>
          </div>

          {/* Average Score */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 hover:bg-zinc-900/60 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-zinc-400">Score moyen</h3>
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
              </div>
            </div>
            <p className={`text-3xl font-bold ${getScoreColor(mockDashboardData.averageScore)}`}>
              {mockDashboardData.averageScore}/100
            </p>
          </div>

          {/* Best Rating */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 hover:bg-zinc-900/60 transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-zinc-400">Meilleure note</h3>
              <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold text-green-400">{mockDashboardData.bestRating.score}/100</p>
            <Link href={`/history/${mockDashboardData.bestRating.id}`} className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors mt-2 inline-block">
              {mockDashboardData.bestRating.name}
            </Link>
          </div>

        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Last Report Card - Spans 2 columns on large screens */}
          <div className="lg:col-span-2 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 hover:border-zinc-700/80 transition-all">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-white">Dernier rapport</h2>
              <Link 
                href="/report" 
                className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
              >
                Voir le rapport complet
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </Link>
            </div>

            <div className="space-y-4">
              {/* Site Info */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-medium text-white mb-1">{mockDashboardData.lastReport.name}</h3>
                  <a 
                    href={mockDashboardData.lastReport.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-zinc-400 hover:text-white transition-colors truncate max-w-md inline-block"
                  >
                    {mockDashboardData.lastReport.url}
                  </a>
                </div>
                <div className={`px-4 py-2 rounded-xl font-semibold border ${getScoreBgColor(mockDashboardData.lastReport.score)}`}>
                  <span className={`text-2xl ${getScoreColor(mockDashboardData.lastReport.score)}`}>
                    {mockDashboardData.lastReport.score}
                  </span>
                  <span className="text-zinc-500 text-sm">/100</span>
                </div>
              </div>

              {/* Analysis Date */}
              <div className="flex items-center gap-2 text-sm text-zinc-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                Analysé le {mockDashboardData.lastReport.date}
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap gap-3 pt-4">
                <Link 
                  href={`/history/${mockDashboardData.lastReport.id}`}
                  className="px-4 py-2 bg-white text-zinc-950 rounded-lg text-sm font-medium hover:bg-zinc-200 transition-colors"
                >
                  Voir l'historique
                </Link>
                <Link 
                  href="/report"
                  className="px-4 py-2 bg-zinc-800 text-white rounded-lg text-sm font-medium hover:bg-zinc-700 transition-colors border border-zinc-700"
                >
                  Voir les détails
                </Link>
              </div>
            </div>
          </div>

          {/* Needs Attention Card */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 hover:border-red-500/30 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-white">À surveiller</h2>
            </div>
            
            <div className="space-y-3">
              <div>
                <Link href={`/history/${mockDashboardData.worstRating.id}`} className="text-base font-medium text-white hover:text-zinc-300 transition-colors">
                  {mockDashboardData.worstRating.name}
                </Link>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-2xl font-bold text-red-400">{mockDashboardData.worstRating.score}</span>
                  <span className="text-sm text-zinc-500">/100</span>
                </div>
              </div>
              
              <p className="text-sm text-zinc-400 leading-relaxed">
                Ce site présente des clauses nécessitant une attention particulière.
              </p>
              
              <Link 
                href={`/history/${mockDashboardData.worstRating.id}`}
                className="inline-flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors mt-2"
              >
                Voir les détails
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                </svg>
              </Link>
            </div>
          </div>

        </div>

        {/* Recent Analyses Table */}
        <div className="mt-10 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800/80 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Analyses récentes</h2>
            <Link 
              href="/history" 
              className="text-sm text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
            >
              Voir tout
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
              </svg>
            </Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-900/80 border-b border-zinc-800 text-zinc-400">
                <tr>
                  <th scope="col" className="px-6 py-3 font-medium">Site</th>
                  <th scope="col" className="px-6 py-3 font-medium">Score</th>
                  <th scope="col" className="px-6 py-3 font-medium">Date</th>
                  <th scope="col" className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {mockDashboardData.recentAnalyses.map((item) => (
                  <tr key={item.id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-medium text-white">{item.name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        item.score >= 76 ? "bg-green-500/10 text-green-400 border-green-500/20" :
                        item.score >= 50 ? "bg-orange-500/10 text-orange-400 border-orange-500/20" :
                        "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}>
                        {item.score}/100
                      </span>
                    </td>
                    <td className="px-6 py-4 text-zinc-400">{item.date}</td>
                    <td className="px-6 py-4 text-right">
                      <Link 
                        href={`/history/${item.id}`}
                        className="text-sm text-zinc-400 hover:text-white transition-colors inline-flex items-center gap-1"
                      >
                        Voir
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                        </svg>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </main>
    </div>
  );
}
