"use client";

import { useState, useEffect, useMemo } from "react";
import Navbar from "./Navbar";
import { getPreferences, ClausePreference } from "@/utils/preferences";
import { getAllReports, Report as ApiReport, mapSeverity } from "@/services/reportService";

interface ClauseAnalysis {
  id: string;
  title: string;
  severity: "bas" | "moyen" | "haut";
  score: number;
  summary: string;
  fullContent: string;
  justification: string;
}

// Map clause types to display titles
const clauseTitles: Record<string, string> = {
  personal_data: "Collecte et utilisation des données personnelles",
  third_party: "Revente ou partage avec des tiers",
  abusive: "Clauses potentiellement abusives",
  retention: "Durée de conservation des données",
  recourse: "Droits de recours et de rétractation",
};

// All expected clause types in order
const expectedClauseTypes = ["personal_data", "third_party", "abusive", "retention", "recourse"];

export default function Report() {
  const [expandedClauses, setExpandedClauses] = useState<Record<string, boolean>>({});
  const [showAllClauses, setShowAllClauses] = useState(false);
  const [userPreferences, setUserPreferences] = useState<ClausePreference[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [reportData, setReportData] = useState<{
    siteName: string;
    siteUrl: string;
    analysisDate: string;
    globalScore: number;
    clauses: ClauseAnalysis[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load user preferences and report data
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [prefs, reports] = await Promise.all([
          getPreferences(),
          getAllReports(),
        ]);

        if (prefs) {
          setUserPreferences(prefs);
        }

        if (reports && reports.length > 0) {
          const latestReport = reports[0];
          
          // Group clauses by type and merge duplicates
          const clausesByType = new Map<string, typeof latestReport.clauses[0][]>();
          latestReport.clauses.forEach(clause => {
            if (!clausesByType.has(clause.type)) {
              clausesByType.set(clause.type, []);
            }
            clausesByType.get(clause.type)!.push(clause);
          });
          
          // Create clauses for all expected types, including missing ones
          const transformedClauses: ClauseAnalysis[] = expectedClauseTypes.map(type => {
            const clauseList = clausesByType.get(type);
            
            if (!clauseList || clauseList.length === 0) {
              // Missing clause - show placeholder with red warning
              return {
                id: type,
                title: clauseTitles[type] || type,
                severity: "haut" as const,
                score: 0,
                summary: "Aucune information fournie pour cette clause lors de l'analyse.",
                fullContent: "Aucune information n'a été fournie pour cette clause lors de l'analyse automatique des CGV. Cela peut signifier que cette problématique n'a pas été détectée ou qu'elle n'est pas applicable aux conditions générales de ce site.",
                justification: "Clause non détectée ou non applicable",
              };
            }
            
            const firstClause = clauseList[0];
            // If there are duplicates, combine their content
            const combinedContent = clauseList.length > 1 
              ? clauseList.map(c => c.content).join('\n\n---\n\n')
              : firstClause.content;
            
            return {
              id: type,
              title: clauseTitles[type] || type,
              severity: mapSeverity(firstClause.severity),
              score: firstClause.score_impact,
              summary: combinedContent.substring(0, 150) + '...',
              fullContent: combinedContent,
              justification: `Impact sur le score : ${firstClause.score_impact}${clauseList.length > 1 ? ` (${clauseList.length} occurrences combinées)` : ''}`,
            };
          });

          const analysisDate = new Date(latestReport.analyzed_at);
          const formattedDate = `${analysisDate.getDate().toString().padStart(2, '0')}/${(analysisDate.getMonth() + 1).toString().padStart(2, '0')}/${analysisDate.getFullYear()} à ${analysisDate.getHours().toString().padStart(2, '0')}h${analysisDate.getMinutes().toString().padStart(2, '0')}`;

          setReportData({
            siteName: latestReport.site,
            siteUrl: latestReport.site,
            analysisDate: formattedDate,
            globalScore: latestReport.global_score,
            clauses: transformedClauses,
          });
        }
      } catch (err) {
        console.error('Error loading report:', err);
        setError('Erreur lors du chargement du rapport');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  // Filter and sort clauses based on user preferences
  const displayedClauses = useMemo(() => {
    if (!reportData) return [];

    // If no preferences are saved, show all clauses in default order
    if (userPreferences.length === 0) {
      return reportData.clauses;
    }

    // Get only checked preferences
    const checkedPrefs = userPreferences.filter(pref => pref.checked);

    // If no preferences are checked and not showing all, return empty (will show warning)
    if (checkedPrefs.length === 0 && !showAllClauses) {
      return [];
    }

    // If showing all clauses (checkbox is checked)
    if (showAllClauses) {
      // Separate selected and unselected clauses
      const selectedClauses = checkedPrefs
        .map(pref => reportData.clauses.find(clause => clause.id === pref.id))
        .filter((clause): clause is ClauseAnalysis => clause !== undefined);
      
      const unselectedClauses = reportData.clauses
        .filter(clause => !checkedPrefs.some(pref => pref.id === clause.id));
      
      // Return selected first (in preference order), then unselected
      return [...selectedClauses, ...unselectedClauses];
    }
    
    // Default: only show selected clauses in user's preferred order
    // Map preferences to clauses in the order they appear in preferences
    const sorted = checkedPrefs
      .map(pref => reportData.clauses.find(clause => clause.id === pref.id))
      .filter((clause): clause is ClauseAnalysis => clause !== undefined);
    
    return sorted;
  }, [reportData, showAllClauses, userPreferences]);

  const toggleClause = (clauseId: string) => {
    setExpandedClauses(prev => ({
      ...prev,
      [clauseId]: !prev[clauseId]
    }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "bas": return "bg-green-500";
      case "moyen": return "bg-orange-500";
      case "haut": return "bg-red-500";
      default: return "bg-zinc-500";
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 76) return "text-green-400";
    if (score >= 50) return "text-orange-400";
    return "text-red-400";
  };

  const getScoreDotColor = (score: number) => {
    if (score >= 76) return "bg-green-500";
    if (score >= 50) return "bg-orange-500";
    return "bg-red-500";
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Loading State */}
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
        ) : !reportData ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-zinc-400">Aucun rapport disponible pour le moment.</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="mb-10 text-center">
              <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mb-3">
                Rapport d'analyse des CGV du site{" "}
                <span className="text-white">
                  {reportData.siteName}
                </span>
              </h1>
              <p className="text-sm text-zinc-400 mb-6">
                (le {reportData.analysisDate})
              </p>
              
              {/* Global Score */}
              <div className="inline-flex items-center gap-3 bg-zinc-900/50 border border-zinc-800/80 rounded-2xl px-8 py-4 shadow-xl backdrop-blur-sm">
                <span className="text-lg font-medium text-zinc-300">Note globale :</span>
                <span className={`text-3xl font-bold ${getScoreColor(reportData.globalScore)}`}>
                  {reportData.globalScore}/100
                </span>
              </div>
            </div>

            {/* No Preferences Warning - Only show if ALL preferences are unchecked */}
            {userPreferences.length > 0 && !showAllClauses && userPreferences.every(pref => !pref.checked) && (
              <div className="bg-orange-500/10 border border-orange-500/30 text-orange-300 px-6 py-4 rounded-2xl text-center mb-6">
                <p className="text-sm font-medium">
                  Aucune clause sélectionnée dans vos préférences. Cochez "Afficher tout" pour voir toutes les clauses ou{" "}
                  <a href="/preferences" className="underline font-semibold hover:text-orange-200">configurez vos préférences</a>.
                </p>
              </div>
            )}

            {/* Clauses List */}
            <div className="space-y-4 mb-6">
              {displayedClauses.map((clause) => {
            const isExpanded = expandedClauses[clause.id];
            const isPlaceholder = clause.justification === "Clause non détectée ou non applicable";
            
            return (
              <div 
                key={clause.id}
                className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden transition-all"
              >
                {/* Clause Header */}
                <button 
                  onClick={() => toggleClause(clause.id)}
                  className="w-full px-6 py-5 flex items-start gap-4 hover:bg-zinc-800/30 transition-colors text-left"
                >
                  {/* Severity Dot */}
                  <div className={`w-4 h-4 rounded-full flex-shrink-0 mt-1 shadow-lg ${
                    isPlaceholder ? 'bg-red-500' : 
                    clause.severity === "haut" ? 'bg-red-500' :
                    clause.severity === "moyen" ? 'bg-orange-500' :
                    'bg-green-500'
                  }`}></div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="text-base sm:text-lg font-medium text-white flex-1">
                        {clause.title}
                      </h3>
                      
                      <div className="flex items-center gap-3">
                        {/* Expand Arrow */}
                        <svg className={`w-5 h-5 text-zinc-400 transition-transform flex-shrink-0 ${isExpanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                        </svg>
                      </div>
                    </div>
                    
                    {/* Summary (always visible) */}
                    {!isExpanded && (
                      <p className="text-sm text-zinc-400 line-clamp-2">
                        {clause.summary}
                      </p>
                    )}
                  </div>
                </button>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="px-6 pb-6 border-t border-zinc-800/50">
                    <div className="mt-4 space-y-4">
                      
                      {/* Full Content */}
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-300 mb-2">Contenu détaillé :</h4>
                        <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-800/50">
                          <div className="text-sm text-zinc-400 leading-relaxed space-y-3">
                            {clause.fullContent.split('\n\n').map((section, idx) => {
                              const [title, ...content] = section.split(':');
                              if (title.startsWith('**') && title.endsWith('**')) {
                                return (
                                  <div key={idx}>
                                    <h5 className="font-semibold text-zinc-300 mb-1">
                                      {title.replace(/\*\*/g, '')}
                                    </h5>
                                    <p className="text-zinc-400 pl-4">
                                      {content.join(':').trim()}
                                    </p>
                                  </div>
                                );
                              }
                              return <p key={idx}>{section}</p>;
                            })}
                          </div>
                        </div>
                      </div>

                      {/* Severity Level - only show if not placeholder */}
                      {!isPlaceholder && (
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-zinc-300">Niveau de sévérité :</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                            clause.severity === "haut" ? "bg-red-500/10 text-red-400 border-red-500/20" :
                            clause.severity === "moyen" ? "bg-orange-500/10 text-orange-400 border-orange-500/20" :
                            "bg-green-500/10 text-green-400 border-green-500/20"
                          }`}>
                            {clause.severity}
                          </span>
                        </div>
                      )}

                      {/* Score Justification */}
                      <div>
                        <h4 className="text-sm font-semibold text-zinc-300 mb-2">Justification du score :</h4>
                        <p className="text-sm text-zinc-400 italic">
                          {clause.justification}
                        </p>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

            {/* "Afficher tout" Checkbox - Only show if not all clauses are selected */}
            {userPreferences.length > 0 && !userPreferences.every(pref => pref.checked) && (
              <div className="flex items-center justify-center gap-3 p-4 bg-zinc-900/30 rounded-xl border border-zinc-800/50">
                <input 
                  type="checkbox" 
                  id="show-all"
                  checked={showAllClauses}
                  onChange={(e) => setShowAllClauses(e.target.checked)}
                  className="w-5 h-5 rounded border-zinc-600 bg-zinc-950 text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-zinc-900 transition-colors cursor-pointer accent-white"
                />
                <label htmlFor="show-all" className="text-sm font-medium text-zinc-300 cursor-pointer select-none">
                  Afficher toutes les clauses
                </label>
              </div>
            )}
          </>
        )}

      </main>
    </div>
  );
}
