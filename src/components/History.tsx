"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import { getAllReports, Report } from "@/services/reportService";

type SortOption = "name-asc" | "name-desc" | "date-desc" | "date-asc" | "score-desc" | "score-asc" | null;
type DateFilter = "7-days" | "30-days" | "6-months" | null;
type ScoreFilter = "0-49" | "50-75" | "76-100" | null;

interface HistoryItem {
  id: number;
  name: string;
  url: string;
  score: number;
  date: string;
}

export default function History() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentSort, setCurrentSort] = useState<SortOption>("name-asc");
  const [dateFilter, setDateFilter] = useState<DateFilter>(null);
  const [scoreFilter, setScoreFilter] = useState<ScoreFilter>(null);
  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const reports = await getAllReports();
        
        // Group reports by site name and keep only the most recent one for each site
        const siteMap = new Map<string, { report: typeof reports[0], item: HistoryItem }>();
        
        reports.forEach((report) => {
          const date = new Date(report.analyzed_at);
          const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
          
          const historyItem: HistoryItem = {
            id: report.id || 0,
            name: report.site,
            url: report.site,
            score: report.global_score,
            date: formattedDate,
          };
          
          // If this site doesn't exist in the map, or if this report is more recent, update it
          const existing = siteMap.get(report.site);
          if (!existing || new Date(report.analyzed_at) > new Date(existing.report.analyzed_at)) {
            siteMap.set(report.site, { report, item: historyItem });
          }
        });
        
        // Convert map to array (extract just the items)
        const transformedData = Array.from(siteMap.values()).map(entry => entry.item);
        
        setHistoryData(transformedData);
      } catch (err) {
        console.error('Error fetching reports:', err);
        setError('Erreur lors du chargement de l\'historique');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, []);

  // Helper function to parse DD/MM/YYYY to a comparable Date object
  const parseDate = (dateStr: string) => {
    const [day, month, year] = dateStr.split('/');
    return new Date(`${year}-${month}-${day}`).getTime();
  };

  // Filter and Sort Data
  const filteredAndSortedData = useMemo(() => {
    // 1. Filter by search query
    let result = historyData;
    
    if (searchQuery.trim() !== "") {
      result = result.filter(item => 
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // 2. Filter by Date
    if (dateFilter) {
      const now = new Date("2026-03-24").getTime(); // Using today's date context
      const dayInMs = 24 * 60 * 60 * 1000;
      
      result = result.filter(item => {
        const itemDate = parseDate(item.date);
        const diffInDays = (now - itemDate) / dayInMs;
        
        switch (dateFilter) {
          case "7-days": return diffInDays <= 7;
          case "30-days": return diffInDays <= 30;
          case "6-months": return diffInDays <= 180;
          default: return true;
        }
      });
    }

    // 3. Filter by Score
    if (scoreFilter) {
      result = result.filter(item => {
        switch (scoreFilter) {
          case "0-49": return item.score >= 0 && item.score <= 49;
          case "50-75": return item.score >= 50 && item.score <= 75;
          case "76-100": return item.score >= 76 && item.score <= 100;
          default: return true;
        }
      });
    }

    // 4. Sort
    if (currentSort) {
      result = [...result].sort((a, b) => {
        switch (currentSort) {
          case "name-asc":
            return a.name.localeCompare(b.name);
          case "name-desc":
            return b.name.localeCompare(a.name);
          case "score-desc":
            return b.score - a.score;
          case "score-asc":
            return a.score - b.score;
          case "date-desc":
            return parseDate(b.date) - parseDate(a.date);
          case "date-asc":
            return parseDate(a.date) - parseDate(b.date);
          default:
            return 0;
        }
      });
    }

    return result;
  }, [historyData, searchQuery, currentSort, dateFilter, scoreFilter]);

  const handleSortSelect = (sortOption: SortOption) => {
    setCurrentSort(sortOption);
    setIsSortOpen(false); // Close dropdown after selection
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Page Title */}
        <h1 className="text-2xl sm:text-3xl font-semibold text-center mb-10 text-white tracking-tight">
          Historique des rapports d'analyse
        </h1>

        {/* Controls Row: Filter, Search, Sort */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
          
          {/* Filter Dropdown */}
          <div className="relative w-full sm:w-auto">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="w-full sm:w-auto flex items-center justify-between gap-2 px-4 py-2.5 bg-zinc-900/50 border border-zinc-800 rounded-xl text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              Filtrer
              <svg className={`w-4 h-4 transition-transform ${isFilterOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>

            {isFilterOpen && (
              <div className="absolute top-full left-0 mt-2 w-56 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-10 p-4">
                
                {/* Clear Filters Button */}
                {(dateFilter || scoreFilter) && (
                  <button 
                    onClick={() => { setDateFilter(null); setScoreFilter(null); setIsFilterOpen(false); }}
                    className="w-full mb-4 text-xs font-medium text-red-400 hover:text-red-300 transition-colors text-left"
                  >
                    Effacer les filtres
                  </button>
                )}

                <div className="mb-4">
                  <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Date</h3>
                  <ul className="space-y-1 text-sm text-zinc-300">
                    <li 
                      onClick={() => { setDateFilter(dateFilter === "7-days" ? null : "7-days"); }}
                      className={`px-2 py-1.5 rounded-md cursor-pointer transition-colors ${dateFilter === "7-days" ? "bg-zinc-800 text-white font-medium" : "hover:text-white hover:bg-zinc-800/50"}`}
                    >
                      7 derniers jours
                    </li>
                    <li 
                      onClick={() => { setDateFilter(dateFilter === "30-days" ? null : "30-days"); }}
                      className={`px-2 py-1.5 rounded-md cursor-pointer transition-colors ${dateFilter === "30-days" ? "bg-zinc-800 text-white font-medium" : "hover:text-white hover:bg-zinc-800/50"}`}
                    >
                      30 derniers jours
                    </li>
                    <li 
                      onClick={() => { setDateFilter(dateFilter === "6-months" ? null : "6-months"); }}
                      className={`px-2 py-1.5 rounded-md cursor-pointer transition-colors ${dateFilter === "6-months" ? "bg-zinc-800 text-white font-medium" : "hover:text-white hover:bg-zinc-800/50"}`}
                    >
                      6 derniers mois
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Note</h3>
                  <ul className="space-y-1 text-sm text-zinc-300">
                    <li 
                      onClick={() => { setScoreFilter(scoreFilter === "0-49" ? null : "0-49"); }}
                      className={`px-2 py-1.5 rounded-md cursor-pointer transition-colors ${scoreFilter === "0-49" ? "bg-zinc-800 text-white font-medium" : "hover:text-white hover:bg-zinc-800/50"}`}
                    >
                      0 à 49
                    </li>
                    <li 
                      onClick={() => { setScoreFilter(scoreFilter === "50-75" ? null : "50-75"); }}
                      className={`px-2 py-1.5 rounded-md cursor-pointer transition-colors ${scoreFilter === "50-75" ? "bg-zinc-800 text-white font-medium" : "hover:text-white hover:bg-zinc-800/50"}`}
                    >
                      50 à 75
                    </li>
                    <li 
                      onClick={() => { setScoreFilter(scoreFilter === "76-100" ? null : "76-100"); }}
                      className={`px-2 py-1.5 rounded-md cursor-pointer transition-colors ${scoreFilter === "76-100" ? "bg-zinc-800 text-white font-medium" : "hover:text-white hover:bg-zinc-800/50"}`}
                    >
                      76 à 100
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
              </svg>
            </div>
            <input 
              type="text" 
              placeholder="Chercher un site" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-full py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-all"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="relative w-full sm:w-auto">
            <button 
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="w-full sm:w-auto flex items-center justify-between gap-2 px-4 py-2.5 bg-zinc-900/50 border border-zinc-800 rounded-xl text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            >
              Trier
              <svg className={`w-4 h-4 transition-transform ${isSortOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>

            {isSortOpen && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-10 p-2">
                <ul className="text-sm text-zinc-300">
                  <li 
                    onClick={() => handleSortSelect("name-asc")}
                    className={`px-3 py-2 hover:bg-zinc-800 hover:text-white rounded-lg cursor-pointer transition-colors ${currentSort === "name-asc" ? "bg-zinc-800 text-white font-medium" : ""}`}
                  >
                    Nom (A-Z)
                  </li>
                  <li 
                    onClick={() => handleSortSelect("name-desc")}
                    className={`px-3 py-2 hover:bg-zinc-800 hover:text-white rounded-lg cursor-pointer transition-colors ${currentSort === "name-desc" ? "bg-zinc-800 text-white font-medium" : ""}`}
                  >
                    Nom (Z-A)
                  </li>
                  <li 
                    onClick={() => handleSortSelect("date-desc")}
                    className={`px-3 py-2 hover:bg-zinc-800 hover:text-white rounded-lg cursor-pointer transition-colors ${currentSort === "date-desc" ? "bg-zinc-800 text-white font-medium" : ""}`}
                  >
                    Date (Plus récent)
                  </li>
                  <li 
                    onClick={() => handleSortSelect("date-asc")}
                    className={`px-3 py-2 hover:bg-zinc-800 hover:text-white rounded-lg cursor-pointer transition-colors ${currentSort === "date-asc" ? "bg-zinc-800 text-white font-medium" : ""}`}
                  >
                    Date (Plus ancien)
                  </li>
                  <li 
                    onClick={() => handleSortSelect("score-desc")}
                    className={`px-3 py-2 hover:bg-zinc-800 hover:text-white rounded-lg cursor-pointer transition-colors ${currentSort === "score-desc" ? "bg-zinc-800 text-white font-medium" : ""}`}
                  >
                    Note (Décroissante)
                  </li>
                  <li 
                    onClick={() => handleSortSelect("score-asc")}
                    className={`px-3 py-2 hover:bg-zinc-800 hover:text-white rounded-lg cursor-pointer transition-colors ${currentSort === "score-asc" ? "bg-zinc-800 text-white font-medium" : ""}`}
                  >
                    Note (Croissante)
                  </li>
                </ul>
              </div>
            )}
          </div>

        </div>

        {/* Data Table */}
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
        ) : filteredAndSortedData.length === 0 ? (
          <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl p-12 text-center">
            <p className="text-zinc-400">
              {historyData.length === 0 
                ? "Aucune analyse disponible pour le moment."
                : "Aucun résultat ne correspond à vos critères de recherche."}
            </p>
          </div>
        ) : (
          <div className="bg-zinc-900/30 border border-zinc-800/80 rounded-2xl overflow-hidden backdrop-blur-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-zinc-900/80 border-b border-zinc-800 text-zinc-400">
                  <tr>
                    <th scope="col" className="px-4 md:px-6 py-4 font-medium w-auto">Nom du site</th>
                    <th scope="col" className="px-4 md:px-6 py-4 font-medium whitespace-nowrap w-32">Note</th>
                    <th scope="col" className="px-4 md:px-6 py-4 font-medium whitespace-nowrap w-40">Dernière analyse</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {filteredAndSortedData.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-800/30 transition-colors">
                      <td className="px-4 md:px-6 py-4 whitespace-nowrap w-auto">
                        <Link href={`/history/${item.id}`} className="font-medium text-white hover:text-zinc-300 transition-colors">
                          {item.name}
                        </Link>
                      </td>
                      <td className="px-4 md:px-6 py-4 whitespace-nowrap w-32">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          item.score >= 76 ? "bg-green-500/10 text-green-400 border-green-500/20" :
                          item.score >= 50 ? "bg-orange-500/10 text-orange-400 border-orange-500/20" :
                          "bg-red-500/10 text-red-400 border-red-500/20"
                        }`}>
                          {item.score}/100
                        </span>
                      </td>
                      <td className="px-4 md:px-6 py-4 text-zinc-400 whitespace-nowrap w-40">
                        {item.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
