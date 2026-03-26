"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import { getAllReports, Report } from "@/services/reportService";

interface DashboardData {
  totalSites: number;
  averageScore: number;
  lastReport: {
    name: string;
    url: string;
    score: number;
    date: string;
    id: number;
  } | null;
  bestRating: {
    name: string;
    score: number;
    id: number;
  } | null;
  worstRating: {
    name: string;
    score: number;
    id: number;
  } | null;
  recentAnalyses: Array<{
    id: number;
    name: string;
    score: number;
    date: string;
  }>;
}

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const reports = await getAllReports();

        if (reports.length === 0) {
          setDashboardData({
            totalSites: 0,
            averageScore: 0,
            lastReport: null,
            bestRating: null,
            worstRating: null,
            recentAnalyses: [],
          });
          setIsLoading(false);
          return;
        }

        // Group reports by site and keep only the most recent one for each site
        const siteMap = new Map<string, typeof reports[0]>();
        reports.forEach((report) => {
          const existing = siteMap.get(report.site);
          if (!existing || new Date(report.analyzed_at) > new Date(existing.analyzed_at)) {
            siteMap.set(report.site, report);
          }
        });
        
        // Convert to array of unique sites (most recent report per site)
        const uniqueSiteReports = Array.from(siteMap.values());

        const totalSites = uniqueSiteReports.length;
        const averageScore = Math.round(
          uniqueSiteReports.reduce((sum, report) => sum + report.global_score, 0) / totalSites
        );

        const formatDate = (dateStr: string) => {
          const date = new Date(dateStr);
          return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
        };

        const sortedByDate = [...uniqueSiteReports].sort((a, b) => 
          new Date(b.analyzed_at).getTime() - new Date(a.analyzed_at).getTime()
        );
        const lastReport = sortedByDate[0];

        const sortedByScore = [...uniqueSiteReports].sort((a, b) => b.global_score - a.global_score);
        const bestRating = sortedByScore[0];
        const worstRating = sortedByScore[sortedByScore.length - 1];

        // Recent analyses should show all analyses (not grouped), sorted by date
        const allSortedByDate = [...reports].sort((a, b) => 
          new Date(b.analyzed_at).getTime() - new Date(a.analyzed_at).getTime()
        );
        const recentAnalyses = allSortedByDate.slice(0, 4).map(report => ({
          id: report.id || 0,
          name: report.site,
          score: report.global_score,
          date: formatDate(report.analyzed_at),
        }));

        setDashboardData({
          totalSites,
          averageScore,
          lastReport: {
            name: lastReport.site,
            url: lastReport.site,
            score: lastReport.global_score,
            date: formatDate(lastReport.analyzed_at),
            id: lastReport.id || 0,
          },
          bestRating: {
            name: bestRating.site,
            score: bestRating.global_score,
            id: bestRating.id || 0,
          },
          worstRating: {
            name: worstRating.site,
            score: worstRating.global_score,
            id: worstRating.id || 0,
          },
          recentAnalyses,
        });
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError('Erreur lors du chargement du tableau de bord');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);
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

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-zinc-400 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors"
            >
              Réessayer
            </button>
          </div>
        ) : !dashboardData || dashboardData.totalSites === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-zinc-400">Aucune analyse disponible pour le moment.</p>
          </div>
        ) : (
          <>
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
            <p className="text-3xl font-bold text-white">{dashboardData.totalSites}</p>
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
            <p className={`text-3xl font-bold ${getScoreColor(dashboardData.averageScore)}`}>
              {dashboardData.averageScore}/100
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
            {dashboardData.bestRating && (
              <>
                <p className="text-3xl font-bold text-green-400">{dashboardData.bestRating.score}/100</p>
                <Link href={`/history/${dashboardData.bestRating.id}`} className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors mt-2 inline-block">
                  {dashboardData.bestRating.name}
                </Link>
              </>
            )}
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

            {dashboardData.lastReport && (
              <div className="space-y-4">
                {/* Site Info */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-medium text-white mb-1">{dashboardData.lastReport.name}</h3>
                    <span className="text-sm text-zinc-400 truncate max-w-md inline-block">
                      {dashboardData.lastReport.url}
                    </span>
                  </div>
                  <div className={`px-4 py-2 rounded-xl font-semibold border ${getScoreBgColor(dashboardData.lastReport.score)}`}>
                    <span className={`text-2xl ${getScoreColor(dashboardData.lastReport.score)}`}>
                      {dashboardData.lastReport.score}
                    </span>
                    <span className="text-zinc-500 text-sm">/100</span>
                  </div>
                </div>

                {/* Analysis Date */}
                <div className="flex items-center gap-2 text-sm text-zinc-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                  </svg>
                  Analysé le {dashboardData.lastReport.date}
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-3 pt-4">
                  <Link 
                    href={`/history/${dashboardData.lastReport.id}`}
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
            )}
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
            
            {dashboardData.worstRating && (
              <div className="space-y-3">
                <div>
                  <Link href={`/history/${dashboardData.worstRating.id}`} className="text-base font-medium text-white hover:text-zinc-300 transition-colors">
                    {dashboardData.worstRating.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-2xl font-bold text-red-400">{dashboardData.worstRating.score}</span>
                    <span className="text-sm text-zinc-500">/100</span>
                  </div>
                </div>
                
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Ce site présente des clauses nécessitant une attention particulière.
                </p>
                
                <Link 
                  href={`/history/${dashboardData.worstRating.id}`}
                  className="inline-flex items-center gap-1 text-sm text-red-400 hover:text-red-300 transition-colors mt-2"
                >
                  Voir les détails
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </Link>
              </div>
            )}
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
                {dashboardData.recentAnalyses.map((item) => (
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
          </>
        )}

      </main>
    </div>
  );
}
