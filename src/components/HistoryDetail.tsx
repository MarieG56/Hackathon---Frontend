"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "./Navbar";

// Mock data representing the history of multiple sites
const mockDatabase: Record<string, any> = {
  "1": {
    id: "1",
    name: "Amazon",
    url: "https://www.amazon.fr",
    versions: [
      {
        id: "v2",
        date: "24/03/2026",
        score: 60,
        changes: [
          {
            clause: "Politique de retours",
            content: "Le délai de retour standard passe de 30 jours à 14 jours pour les produits électroniques...",
            severity: "haut",
            previousSeverity: "bas",
          }
        ]
      },
      {
        id: "v1",
        date: "10/01/2026",
        score: 65,
        changes: []
      }
    ]
  },
  "2": {
    id: "2",
    name: "CDiscount",
    url: "https://www.cdiscount.com",
    versions: [
      {
        id: "v3",
        date: "12/04/2026",
        score: 70,
        changes: [
          {
            clause: "Collecte et utilisation des données personnelles",
            content: "Nous collectons vos données pour améliorer nos services et personnaliser votre expérience. Les données peuvent être partagées avec nos partenaires commerciaux...",
            severity: "moyen",
            previousSeverity: "haut",
          },
          {
            clause: "Revente ou partage avec des tiers",
            content: "Les données collectées peuvent être revendues à des tiers à des fins de ciblage publicitaire. L'utilisateur peut s'y opposer dans les paramètres de son compte...",
            severity: "moyen",
            previousSeverity: "moyen",
          }
        ]
      },
      {
        id: "v2",
        date: "28/03/2026",
        score: 62,
        changes: [
          {
            clause: "Conditions de remboursement",
            content: "Les remboursements sont effectués sous forme de bons d'achat valables 6 mois...",
            severity: "haut",
            previousSeverity: "bas",
          }
        ]
      },
      {
        id: "v1",
        date: "24/03/2026",
        score: 62,
        changes: []
      }
    ]
  },
  "3": {
    id: "3",
    name: "Fnac",
    url: "https://www.fnac.com",
    versions: [
      {
        id: "v1",
        date: "15/03/2026",
        score: 78,
        changes: []
      }
    ]
  },
  "4": {
    id: "4",
    name: "Netflix",
    url: "https://www.netflix.com",
    versions: [
      {
        id: "v2",
        date: "10/03/2026",
        score: 85,
        changes: [
          {
            clause: "Partage de compte",
            content: "Le partage de compte en dehors du foyer principal entraînera des frais supplémentaires de 5,99€ par mois...",
            severity: "haut",
            previousSeverity: "bas",
          }
        ]
      },
      {
        id: "v1",
        date: "01/01/2026",
        score: 90,
        changes: []
      }
    ]
  }
};

export default function HistoryDetail({ id }: { id: string }) {
  // Simulate fetching data from an API based on the ID
  const data = mockDatabase[id];
  
  // State to track which version details are currently expanded
  // We safely initialize it only if data exists and has versions
  const [expandedVersions, setExpandedVersions] = useState<Record<string, boolean>>(() => {
    if (data && data.versions.length > 0) {
      return { [data.versions[0].id]: true }; // Expand the latest version by default
    }
    return {};
  });

  // If the ID doesn't exist in our mock database
  if (!data) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Site introuvable</h1>
          <p className="text-zinc-400 mb-8">L'historique pour ce site n'existe pas ou a été supprimé.</p>
          <Link href="/history" className="bg-white text-zinc-950 px-6 py-3 rounded-xl font-medium hover:bg-zinc-200 transition-colors">
            Retour à l'historique
          </Link>
        </main>
      </div>
    );
  }

  const toggleVersion = (versionId: string) => {
    setExpandedVersions(prev => ({
      ...prev,
      [versionId]: !prev[versionId]
    }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "bas": return "text-green-400 bg-green-400/10 border-green-400/20";
      case "moyen": return "text-yellow-400 bg-yellow-400/10 border-yellow-400/20";
      case "haut": return "text-red-400 bg-red-400/10 border-red-400/20";
      default: return "text-zinc-400 bg-zinc-800 border-zinc-700";
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Back Button */}
        <Link 
          href="/history" 
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors mb-8"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Retour à l'historique
        </Link>

        {/* Page Title */}
        <div className="mb-12">
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight mb-2">
            Historique des rapports d'analyse
          </h1>
          <div className="flex items-center gap-3">
            <span className="text-xl text-zinc-400">Site :</span>
            <a 
              href={data.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xl font-medium text-white hover:underline underline-offset-4 decoration-zinc-500 transition-all"
            >
              {data.name}
            </a>
          </div>
        </div>

        {/* Versions Timeline */}
        <div className="space-y-6">
          {data.versions.map((version) => {
            const isExpanded = expandedVersions[version.id];
            
            return (
              <div 
                key={version.id} 
                className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden transition-all duration-200"
              >
                {/* Version Header (Clickable) */}
                <button 
                  onClick={() => toggleVersion(version.id)}
                  className="w-full px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-800/30 transition-colors text-left"
                >
                  <div className="flex items-center gap-4">
                    <h2 className="text-lg font-medium text-white">
                      Version du {version.date}
                    </h2>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      version.score >= 76 ? "bg-green-500/10 text-green-400 border-green-500/20" :
                      version.score >= 50 ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" :
                      "bg-red-500/10 text-red-400 border-red-500/20"
                    }`}>
                      Score : {version.score}/100
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
                    {isExpanded ? "Cacher les détails" : "Voir les détails"}
                    <svg className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-zinc-800/50">
                    {version.changes.length > 0 ? (
                      <div className="space-y-6 mt-4">
                        {version.changes.map((change, index) => (
                          <div key={index} className="relative pl-6 border-l-2 border-zinc-700">
                            {/* Bullet point */}
                            <div className="absolute w-3 h-3 bg-zinc-700 rounded-full -left-[7px] top-1.5 ring-4 ring-zinc-900"></div>
                            
                            <h3 className="text-base font-medium text-white mb-2">
                              Modification de la clause <span className="text-zinc-300 italic">"{change.clause}"</span>
                            </h3>
                            
                            <div className="bg-zinc-950/50 rounded-xl p-4 border border-zinc-800/50 mb-3">
                              <p className="text-sm text-zinc-400 leading-relaxed">
                                <span className="font-medium text-zinc-300">Contenu modifié :</span> {change.content}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-2 text-sm">
                              <span className="text-zinc-400">Niveau de sévérité :</span>
                              <span className={`px-2 py-0.5 rounded-md text-xs font-medium border ${getSeverityColor(change.severity)}`}>
                                {change.severity}
                              </span>
                              <span className="text-zinc-500 ml-2">
                                (version précédente : <span className="italic">{change.previousSeverity}</span>)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-4 text-center py-8 bg-zinc-950/30 rounded-xl border border-zinc-800/30 border-dashed">
                        <p className="text-zinc-500 text-sm">Aucune modification détectée par rapport à la version précédente.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </main>
    </div>
  );
}
