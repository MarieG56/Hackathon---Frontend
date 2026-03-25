"use client";

import { useState, useEffect, useMemo } from "react";
import Navbar from "./Navbar";
import { getPreferences, ClausePreference } from "@/utils/preferences";

interface ClauseAnalysis {
  id: string;
  title: string;
  severity: "bas" | "moyen" | "haut";
  score: number;
  summary: string;
  fullContent: string;
  justification: string;
}

// Mock data for the latest report (based on Cdiscount CGV)
// In production, this would come from your API endpoint with the actual analysis timestamp
const mockReportData = {
  siteName: "Cdiscount",
  siteUrl: "https://clients.cdiscount.com/Simple/Cgv.aspx",
  analysisDate: "25/03/2026 à 15h42", // This will come from the API when the analysis was performed
  globalScore: 45,
  clauses: [
    {
      id: "personal_data",
      title: "Collecte et utilisation des données personnelles",
      severity: "haut" as const,
      score: 42,
      summary: "Cdiscount utilise des technologies de tracking étendues avec partage de données à des partenaires publicitaires...",
      fullContent: "**Données collectées:** Le site collecte un identifiant d'équipement (Device fingerprinting) via ThreatMetrix, l'historique de navigation, les données d'achat, et les préférences utilisateur.\n\n**Méthodes d'utilisation:** Ces données sont utilisées pour le ciblage publicitaire, l'amélioration des recommandations, et partagées avec de nombreux partenaires publicitaires tiers.\n\n**Droits de l'utilisateur sur les données:** Le mécanisme d'opt-out est complexe et peu accessible pour l'utilisateur moyen. Les cookies de tracking sont activés par défaut sans consentement préalable clair.",
      justification: "Utilisation extensive de technologies de tracking avec partage étendu à des tiers et mécanisme d'opt-out peu accessible.",
    },
    {
      id: "third_party",
      title: "Revente ou partage avec des tiers",
      severity: "haut" as const,
      score: 38,
      summary: "Les données peuvent être revendues à des partenaires commerciaux et publicitaires...",
      fullContent: "**Partage avec des partenaires:** Les CGV autorisent le partage de données personnelles avec des partenaires commerciaux pour l'amélioration des services et le marketing ciblé.\n\n**Revente à des tiers:** Les données peuvent être revendues à des fins de ciblage publicitaire. La liste des partenaires tiers n'est pas clairement communiquée.\n\n**Transferts internationaux:** Possibilité de transferts de données vers des pays hors UE sans garanties suffisantes. Le consentement implicite est présumé par la simple utilisation du site.",
      justification: "Autorisation large de revente de données sans transparence sur les destinataires et sans consentement explicite.",
    },
    {
      id: "abusive",
      title: "Clauses potentiellement abusives",
      severity: "haut" as const,
      score: 40,
      summary: "Cdiscount se réserve des droits unilatéraux très étendus sans justification claire...",
      fullContent: "**Droits de recours limités:** Le site se réserve le droit de refuser, annuler ou suspendre une commande sans justification détaillée. Les critères de suspension ou d'annulation sont vagues et laissent une large marge d'interprétation au vendeur.\n\n**Modifications unilatérales:** Les CGV peuvent être modifiées à tout moment sans notification préalable aux utilisateurs existants.\n\n**Limitations de responsabilité excessives:** Le compte client peut être suspendu ou fermé de manière discrétionnaire. La plateforme limite sa responsabilité de manière extensive en cas de problème.",
      justification: "Droits de refus et suspension très larges sans garanties suffisantes pour le consommateur, modification unilatérale des CGV sans notification.",
    },
    {
      id: "retention",
      title: "Durée de conservation des données",
      severity: "moyen" as const,
      score: 52,
      summary: "Les données sont conservées pendant des durées très étendues sans justification claire...",
      fullContent: "**Durée de stockage:** Les informations personnelles sont conservées pendant 5 ans après la fermeture du compte, durée qui dépasse les standards habituels du secteur (généralement 2-3 ans).\n\n**Conditions de suppression:** Le droit à l'effacement n'est pas clairement expliqué et les procédures pour exercer ce droit sont complexes. Certaines données peuvent être conservées indéfiniment pour des raisons de conformité légale sans détails précis.",
      justification: "Durée de conservation excessive et supérieure aux standards, manque de clarté sur le droit à l'effacement.",
    },
    {
      id: "recourse",
      title: "Droits de recours et de rétractation",
      severity: "moyen" as const,
      score: 53,
      summary: "Le droit de rétractation est respecté mais les procédures de recours sont complexes...",
      fullContent: "**Droit de rétractation:** Cdiscount respecte le délai légal de rétractation de 14 jours pour la plupart des produits. Les frais de retour peuvent rester à la charge du consommateur dans certains cas non explicités.\n\n**Médiation et litiges:** Les procédures de recours et de médiation ne sont pas clairement détaillées. Le service de médiation FEVAD est mentionné mais les modalités d'accès ne sont pas simplifiées.\n\n**Juridiction compétente:** Les tribunaux français sont désignés comme compétents, conformément à la réglementation européenne.",
      justification: "Respect du minimum légal mais procédures complexes et frais de retour ambigus.",
    },
  ]
};

export default function Report() {
  const [expandedClauses, setExpandedClauses] = useState<Record<string, boolean>>({});
  const [showAllClauses, setShowAllClauses] = useState(false);
  const [userPreferences, setUserPreferences] = useState<ClausePreference[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load user preferences
  useEffect(() => {
    const loadPreferences = async () => {
      const prefs = await getPreferences();
      if (prefs) {
        setUserPreferences(prefs);
      }
      setIsLoading(false);
    };
    loadPreferences();
  }, []);

  // Filter and sort clauses based on user preferences
  const displayedClauses = useMemo(() => {
    // If no preferences are saved, show all clauses in default order
    if (userPreferences.length === 0) {
      return mockReportData.clauses;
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
        .map(pref => mockReportData.clauses.find(clause => clause.id === pref.id))
        .filter((clause): clause is ClauseAnalysis => clause !== undefined);
      
      const unselectedClauses = mockReportData.clauses
        .filter(clause => !checkedPrefs.some(pref => pref.id === clause.id));
      
      // Return selected first (in preference order), then unselected
      return [...selectedClauses, ...unselectedClauses];
    }
    
    // Default: only show selected clauses in user's preferred order
    // Map preferences to clauses in the order they appear in preferences
    const sorted = checkedPrefs
      .map(pref => mockReportData.clauses.find(clause => clause.id === pref.id))
      .filter((clause): clause is ClauseAnalysis => clause !== undefined);
    
    return sorted;
  }, [showAllClauses, userPreferences]);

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
        
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mb-3">
            Rapport d'analyse des CGV du site{" "}
            <a 
              href={mockReportData.siteUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-white hover:underline underline-offset-4 decoration-zinc-500"
            >
              {mockReportData.siteName}
            </a>
          </h1>
          <p className="text-sm text-zinc-400 mb-6">
            (le {mockReportData.analysisDate})
          </p>
          
          {/* Global Score */}
          <div className="inline-flex items-center gap-3 bg-zinc-900/50 border border-zinc-800/80 rounded-2xl px-8 py-4 shadow-xl backdrop-blur-sm">
            <span className="text-lg font-medium text-zinc-300">Note globale :</span>
            <span className={`text-3xl font-bold ${getScoreColor(mockReportData.globalScore)}`}>
              {mockReportData.globalScore}/100
            </span>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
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
                  {/* Score Dot */}
                  <div className={`w-4 h-4 rounded-full ${getScoreDotColor(clause.score)} flex-shrink-0 mt-1 shadow-lg`}></div>
                  
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="text-base sm:text-lg font-medium text-white flex-1">
                        {clause.title}
                      </h3>
                      
                      <div className="flex items-center gap-3">
                        {/* Score Badge */}
                        <span className={`text-sm font-semibold ${getScoreColor(clause.score)} whitespace-nowrap`}>
                          {clause.score}/100
                        </span>
                        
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

                      {/* Severity Level */}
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
