"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "./Navbar";
import { getReportById, getReportsBySite, mapSeverity } from "@/services/reportService";

interface ClauseAnalysis {
  id: string;
  title: string;
  severity: "bas" | "moyen" | "haut";
  score: number;
  summary: string;
  fullContent: string;
  justification: string;
}

interface Change {
  clause: string;
  content: string;
  severity: string;
  previousSeverity: string;
}

interface Version {
  id: string;
  date: string;
  score: number;
  changes: Change[];
  clauses?: ClauseAnalysis[];
  isFirstAnalysis?: boolean;
  summary?: string;
}

// DEPRECATED: Mock data - now using real API data
// Kept for reference only
const mockDatabase_DEPRECATED: Record<string, any> = {
  "1": {
    id: "1",
    name: "Amazon",
    url: "https://www.amazon.fr/gp/help/customer/display.html?nodeId=GLSBYFE9MGKKQXXM",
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
        ],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "moyen",
            score: 55,
            summary: "Amazon collecte des données de navigation et d'achat pour personnaliser l'expérience utilisateur...",
            fullContent: "Amazon collecte et traite vos données personnelles incluant l'historique de navigation, les achats, les préférences et les données d'appareil. Ces informations sont utilisées pour améliorer les recommandations et personnaliser votre expérience d'achat.",
            justification: "Collecte extensive de données avec usage marketing, mécanisme d'opt-out disponible mais nécessitant des actions de l'utilisateur."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "moyen",
            score: 58,
            summary: "Les données peuvent être partagées avec des partenaires commerciaux et publicitaires...",
            fullContent: "Amazon peut partager vos données avec ses filiales et partenaires commerciaux pour des fins de marketing et de publicité ciblée. Ces partenariats incluent des services tiers qui peuvent utiliser vos données selon leurs propres politiques.",
            justification: "Partage de données avec des tiers à des fins commerciales, manque de transparence sur l'étendue du partage."
          },
          {
            id: "abusive",
            title: "Politique de retours",
            severity: "haut",
            score: 45,
            summary: "Le délai de retour standard passe de 30 jours à 14 jours pour les produits électroniques...",
            fullContent: "Les produits électroniques ne peuvent être retournés que dans un délai de 14 jours à compter de la réception, contre 30 jours auparavant. Cette modification réduit significativement les droits des consommateurs pour cette catégorie de produits.",
            justification: "Réduction importante du délai de rétractation pour une catégorie majeure de produits vendus sur la plateforme."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "moyen",
            score: 62,
            summary: "Les données sont conservées pendant toute la durée de votre compte et jusqu'à 3 ans après sa fermeture...",
            fullContent: "Amazon conserve vos données personnelles pendant toute la durée d'activité de votre compte, puis pendant 3 années supplémentaires après la fermeture de celui-ci pour des besoins légaux et commerciaux.",
            justification: "Durée de conservation longue après fermeture du compte, conforme aux obligations légales mais extensive."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 78,
            summary: "Le droit de rétractation légal de 14 jours est respecté pour la plupart des produits...",
            fullContent: "Amazon respecte le délai légal de rétractation de 14 jours pour la majorité des produits. Les garanties légales sont clairement mentionnées et les procédures de retour sont facilitées via l'Espace Client.",
            justification: "Respect des obligations légales avec procédures claires et accessibles."
          }
        ]
      },
      {
        id: "v1",
        date: "10/01/2026",
        score: 65,
        changes: [],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "moyen",
            score: 60,
            summary: "Amazon collecte des données de navigation et d'achat pour personnaliser l'expérience utilisateur...",
            fullContent: "Amazon collecte et traite vos données personnelles incluant l'historique de navigation et les achats. Ces informations sont utilisées pour améliorer les recommandations.",
            justification: "Collecte de données avec usage marketing, mécanisme d'opt-out disponible."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "moyen",
            score: 62,
            summary: "Les données peuvent être partagées avec des partenaires commerciaux...",
            fullContent: "Amazon peut partager vos données avec ses filiales et partenaires commerciaux pour des fins de marketing.",
            justification: "Partage de données avec des tiers à des fins commerciales."
          },
          {
            id: "abusive",
            title: "Politique de retours",
            severity: "bas",
            score: 75,
            summary: "Le délai de retour standard est de 30 jours pour tous les produits...",
            fullContent: "Les produits peuvent être retournés dans un délai de 30 jours à compter de la réception. Cette politique généreuse offre une grande flexibilité aux consommateurs.",
            justification: "Délai de rétractation supérieur au minimum légal pour toutes catégories de produits."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "moyen",
            score: 65,
            summary: "Les données sont conservées pendant toute la durée de votre compte et jusqu'à 3 ans après sa fermeture...",
            fullContent: "Amazon conserve vos données personnelles pendant toute la durée d'activité de votre compte, puis pendant 3 années supplémentaires après la fermeture.",
            justification: "Durée de conservation longue après fermeture du compte."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 72,
            summary: "Le droit de rétractation légal de 14 jours est respecté...",
            fullContent: "Amazon respecte le délai légal de rétractation de 14 jours. Les garanties légales sont clairement mentionnées.",
            justification: "Respect des obligations légales avec procédures claires."
          }
        ],
        isFirstAnalysis: true,
        summary: "Première analyse des CGV d'Amazon. Score global de 65/100 indiquant une protection moyenne des utilisateurs. La politique de retours est avantageuse mais des clauses sur la collecte de données nécessitent attention."
      }
    ]
  },
  "2": {
    id: "2",
    name: "Cdiscount",
    url: "https://clients.cdiscount.com/Simple/Cgv.aspx",
    versions: [
      {
        id: "v3",
        date: "25/03/2026",
        score: 45,
        changes: [
          {
            clause: "Collecte et utilisation des données personnelles",
            content: "Ajout de nouvelles pratiques de tracking publicitaire avec partage étendu à des partenaires tiers...",
            severity: "haut",
            previousSeverity: "haut",
          },
          {
            clause: "Clauses potentiellement abusives",
            content: "Extension des droits de suspension et de refus de commande sans justification détaillée...",
            severity: "haut",
            previousSeverity: "moyen",
          }
        ],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "haut",
            score: 42,
            summary: "Cdiscount utilise des technologies de tracking étendues avec partage de données à des partenaires publicitaires...",
            fullContent: "**Données collectées:** Le site collecte un identifiant d'équipement (Device fingerprinting) via ThreatMetrix, l'historique de navigation, et les données d'achat.\n\n**Méthodes d'utilisation:** Ces données sont utilisées pour le ciblage publicitaire et partagées avec de nombreux partenaires publicitaires tiers.\n\n**Droits de l'utilisateur sur les données:** Le mécanisme d'opt-out est complexe et peu accessible pour l'utilisateur moyen.",
            justification: "Utilisation extensive de technologies de tracking avec partage étendu à des tiers et mécanisme d'opt-out peu accessible."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "haut",
            score: 38,
            summary: "Les données peuvent être revendues à des partenaires commerciaux et publicitaires...",
            fullContent: "**Partage avec des partenaires:** Les CGV autorisent le partage de données personnelles avec des partenaires commerciaux.\n\n**Revente à des tiers:** Les données peuvent être revendues à des fins de ciblage publicitaire et de marketing. La liste des partenaires tiers n'est pas clairement communiquée.\n\n**Transferts internationaux:** Possibilité de transferts vers des pays hors UE sans garanties suffisantes.",
            justification: "Autorisation large de revente de données sans transparence sur les destinataires."
          },
          {
            id: "abusive",
            title: "Clauses potentiellement abusives",
            severity: "haut",
            score: 40,
            summary: "Cdiscount se réserve des droits unilatéraux très étendus sans justification claire...",
            fullContent: "**Droits de recours limités:** Le site se réserve le droit de refuser, annuler ou suspendre une commande sans justification détaillée.\n\n**Modifications unilatérales:** Les CGV peuvent être modifiées à tout moment sans notification préalable aux utilisateurs existants.\n\n**Limitations de responsabilité excessives:** Le compte client peut être suspendu ou fermé de manière discrétionnaire.",
            justification: "Droits de refus et suspension très larges sans garanties suffisantes pour le consommateur, modification unilatérale des CGV."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "moyen",
            score: 52,
            summary: "Les données sont conservées pendant des durées très étendues sans justification claire...",
            fullContent: "**Durée de stockage:** Les informations personnelles sont conservées pendant 5 ans après la fermeture du compte, durée qui dépasse les standards habituels du secteur (généralement 2-3 ans).\n\n**Conditions de suppression:** Le droit à l'effacement n'est pas clairement expliqué et les procédures pour exercer ce droit sont complexes.",
            justification: "Durée de conservation excessive et supérieure aux standards, manque de clarté sur le droit à l'effacement."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "moyen",
            score: 53,
            summary: "Le droit de rétractation est respecté mais les procédures de recours sont complexes...",
            fullContent: "**Droit de rétractation:** Cdiscount respecte le délai légal de rétractation de 14 jours. Les frais de retour peuvent rester à la charge du consommateur dans certains cas non explicités.\n\n**Médiation et litiges:** Les procédures de recours et de médiation ne sont pas clairement détaillées.\n\n**Juridiction compétente:** Les tribunaux français sont désignés comme compétents, conformément à la réglementation européenne.",
            justification: "Respect du minimum légal mais procédures complexes et frais de retour ambigus."
          }
        ]
      },
      {
        id: "v2",
        date: "15/03/2026",
        score: 62,
        changes: [
          {
            clause: "Revente ou partage avec des tiers",
            content: "Modification de la politique de partage : les données peuvent maintenant être partagées avec des partenaires publicitaires...",
            severity: "moyen",
            previousSeverity: "moyen",
          }
        ],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "haut",
            score: 48,
            summary: "Cdiscount utilise des cookies et un système de Device fingerprinting via ThreatMetrix...",
            fullContent: "Le site collecte un identifiant d'équipement via ThreatMetrix. Le mécanisme d'opt-out n'est pas clairement expliqué dans cette version.",
            justification: "Utilisation de technologies de tracking avancées avec mécanisme d'opt-out peu accessible."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "moyen",
            score: 65,
            summary: "Les CGV mentionnent un possible partage avec des partenaires commerciaux...",
            fullContent: "Les données peuvent être partagées avec des partenaires commerciaux. La politique de protection n'est pas suffisamment détaillée dans les CGV.",
            justification: "Manque de clarté sur le partage de données avec des tiers."
          },
          {
            id: "abusive",
            title: "Clauses potentiellement abusives",
            severity: "moyen",
            score: 60,
            summary: "Cdiscount se réserve plusieurs droits unilatéraux...",
            fullContent: "Le site se réserve le droit de refuser ou suspendre une commande pour motifs légitimes. Les CGV peuvent être modifiées à tout moment.",
            justification: "Droits de refus et suspension larges laissant une marge d'appréciation importante."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "moyen",
            score: 68,
            summary: "Les données sont conservées pendant 3 ans...",
            fullContent: "Les informations sont conservées pendant une durée de 3 ans. Durée de conservation conforme aux standards du secteur.",
            justification: "Durée de conservation standard et conforme."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 80,
            summary: "Le droit de rétractation légal de 14 jours est respecté...",
            fullContent: "Cdiscount respecte le délai légal de rétractation de 14 jours. Un service de médiation via la FEVAD est proposé.",
            justification: "Respect complet des obligations légales avec procédures claires."
          }
        ]
      },
      {
        id: "v1",
        date: "10/03/2026",
        score: 62,
        changes: [],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "haut",
            score: 48,
            summary: "Cdiscount utilise des cookies et un système de Device fingerprinting...",
            fullContent: "Le site collecte un identifiant d'équipement via ThreatMetrix pour contrôler les commandes. Le mécanisme d'opt-out n'est pas clairement expliqué.",
            justification: "Utilisation de technologies de tracking avec mécanisme d'opt-out peu accessible."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "moyen",
            score: 65,
            summary: "Les CGV mentionnent un possible partage avec des partenaires commerciaux...",
            fullContent: "Les données peuvent être partagées avec des partenaires commerciaux. La politique n'est pas suffisamment détaillée.",
            justification: "Manque de clarté sur le partage de données avec des tiers."
          },
          {
            id: "abusive",
            title: "Clauses potentiellement abusives",
            severity: "moyen",
            score: 60,
            summary: "Cdiscount se réserve plusieurs droits unilatéraux...",
            fullContent: "Le site se réserve le droit de refuser ou suspendre une commande pour motifs légitimes.",
            justification: "Droits de refus et suspension larges."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "moyen",
            score: 68,
            summary: "Les données sont conservées pendant 3 ans...",
            fullContent: "Les informations sont conservées pendant 3 ans. Durée de conservation conforme aux standards.",
            justification: "Durée de conservation standard et conforme."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 80,
            summary: "Le droit de rétractation légal de 14 jours est respecté...",
            fullContent: "Cdiscount respecte le délai légal de rétractation de 14 jours. Service de médiation disponible.",
            justification: "Respect complet des obligations légales."
          }
        ],
        isFirstAnalysis: true,
        summary: "Première analyse des CGV de ce site. Score global de 62/100 indiquant des clauses moyennement protectrices pour l'utilisateur. Points d'attention identifiés : collecte de données, conditions de remboursement."
      }
    ]
  },
  "3": {
    id: "3",
    name: "Fnac",
    url: "https://www.fnac.com/Help/cgv-fnac",
    versions: [
      {
        id: "v1",
        date: "15/03/2026",
        score: 78,
        changes: [],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "bas",
            score: 76,
            summary: "La Fnac collecte uniquement les données nécessaires au traitement des commandes...",
            fullContent: "La collecte de données est limitée aux informations strictement nécessaires pour la gestion des commandes et la relation client. Les cookies marketing nécessitent un consentement explicite.",
            justification: "Collecte de données proportionnée et transparente avec mécanismes de consentement clairs."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "bas",
            score: 82,
            summary: "Aucune revente de données personnelles à des tiers commerciaux...",
            fullContent: "La Fnac s'engage à ne pas revendre les données personnelles de ses clients. Le partage est limité aux prestataires techniques sous contrat de confidentialité.",
            justification: "Engagement clair contre la revente de données avec partage limité et encadré."
          },
          {
            id: "abusive",
            title: "Clauses potentiellement abusives",
            severity: "moyen",
            score: 72,
            summary: "Quelques clauses de réserve standard pour le vendeur...",
            fullContent: "La Fnac se réserve le droit d'annuler une commande en cas d'erreur de prix manifeste ou d'indisponibilité du produit. Ces clauses sont conformes aux pratiques du secteur.",
            justification: "Clauses de protection du vendeur standards et proportionnées."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "bas",
            score: 80,
            summary: "Les données sont conservées pendant la durée légale nécessaire...",
            fullContent: "Les données personnelles sont conservées conformément aux durées légales : 3 ans pour les prospects, durée de la relation commerciale + 5 ans pour les clients actifs.",
            justification: "Durées de conservation strictement conformes aux obligations légales."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 85,
            summary: "Droit de rétractation de 14 jours clairement expliqué avec procédure simplifiée...",
            fullContent: "La Fnac respecte et facilite l'exercice du droit de rétractation de 14 jours. Les garanties légales sont détaillées et un service de médiation est accessible. Les procédures de retour sont simples et gratuites.",
            justification: "Respect exemplaire des droits des consommateurs avec procédures facilitées et service de médiation accessible."
          }
        ],
        isFirstAnalysis: true,
        summary: "Première analyse des CGV de la Fnac. Excellent score de 78/100 démontrant un bon niveau de protection des consommateurs. CGV claires et conformes aux réglementations en vigueur."
      }
    ]
  },
  "4": {
    id: "4",
    name: "Netflix",
    url: "https://help.netflix.com/legal/termsofuse",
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
        ],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "bas",
            score: 85,
            summary: "Netflix collecte les données de visionnage et de préférences avec un consentement clair...",
            fullContent: "Netflix collecte les données de visionnage, préférences et historique de navigation uniquement pour améliorer le service de recommandation. Tous les usages sont clairement expliqués avec un consentement explicite requis.",
            justification: "Collecte transparente et limitée avec consentement explicite et finalités clairement définies."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "bas",
            score: 88,
            summary: "Netflix ne revend pas les données personnelles à des tiers...",
            fullContent: "Netflix s'engage explicitement à ne pas revendre les données personnelles. Le partage est strictement limité aux prestataires techniques sous contrat de confidentialité strict.",
            justification: "Engagement fort contre la revente de données avec encadrement strict du partage."
          },
          {
            id: "abusive",
            title: "Partage de compte",
            severity: "haut",
            score: 45,
            summary: "Le partage de compte en dehors du foyer principal entraîne des frais supplémentaires...",
            fullContent: "Le partage de compte en dehors du foyer principal entraînera des frais supplémentaires de 5,99€ par mois. Cette restriction limite fortement l'usage familial et amical du service.",
            justification: "Nouvelle politique restrictive imposant des frais pour un usage auparavant autorisé, impactant négativement les utilisateurs."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "bas",
            score: 90,
            summary: "Les données sont conservées pendant la durée de l'abonnement et 1 an après résiliation...",
            fullContent: "Netflix conserve les données personnelles pendant la durée de l'abonnement actif et 1 année après sa résiliation, durée minimale conforme aux obligations légales.",
            justification: "Durée de conservation minimale et proportionnée aux besoins du service."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 92,
            summary: "Droits des utilisateurs clairement expliqués avec accès facile...",
            fullContent: "Netflix détaille clairement tous les droits des utilisateurs (accès, rectification, suppression, portabilité) avec des procédures simples et accessibles directement dans le compte utilisateur.",
            justification: "Respect exemplaire des droits des utilisateurs avec procédures facilitées et transparentes."
          }
        ]
      },
      {
        id: "v1",
        date: "01/01/2026",
        score: 90,
        changes: [],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "bas",
            score: 88,
            summary: "Netflix collecte les données de visionnage avec un consentement clair...",
            fullContent: "Netflix collecte les données de visionnage et préférences uniquement pour améliorer le service. Tous les usages sont clairement expliqués.",
            justification: "Collecte transparente et limitée avec consentement explicite."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "bas",
            score: 90,
            summary: "Netflix ne revend pas les données personnelles à des tiers...",
            fullContent: "Netflix s'engage explicitement à ne pas revendre les données personnelles. Le partage est strictement limité aux prestataires techniques.",
            justification: "Engagement fort contre la revente de données."
          },
          {
            id: "abusive",
            title: "Partage de compte",
            severity: "bas",
            score: 92,
            summary: "Le partage de compte au sein du foyer est autorisé et encouragé...",
            fullContent: "Netflix permet et encourage le partage de compte au sein d'un même foyer familial sans restriction ni frais supplémentaires.",
            justification: "Politique de partage flexible et favorable aux utilisateurs."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "bas",
            score: 90,
            summary: "Les données sont conservées pendant la durée de l'abonnement et 1 an après...",
            fullContent: "Netflix conserve les données pendant la durée de l'abonnement actif et 1 année après sa résiliation.",
            justification: "Durée de conservation minimale et proportionnée."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 92,
            summary: "Droits des utilisateurs clairement expliqués...",
            fullContent: "Netflix détaille clairement tous les droits des utilisateurs avec des procédures simples et accessibles.",
            justification: "Respect exemplaire des droits des utilisateurs."
          }
        ],
        isFirstAnalysis: true,
        summary: "Première analyse des CGV de Netflix. Excellent score de 90/100 reflétant des conditions générales très protectrices des utilisateurs. Transparence sur l'utilisation des données et droits de rétractation clairement établis."
      }
    ]
  },
  "5": {
    id: "5",
    name: "Spotify",
    url: "https://www.spotify.com/fr/legal/end-user-agreement/",
    versions: [
      {
        id: "v1",
        date: "20/03/2026",
        score: 72,
        changes: [],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "moyen",
            score: 70,
            summary: "Spotify collecte des données d'écoute et de préférences musicales pour personnaliser les recommandations...",
            fullContent: "**Données collectées:** Spotify collecte l'historique d'écoute, les préférences musicales, et les données de localisation.\n\n**Méthodes d'utilisation:** Ces données sont utilisées pour la personnalisation des recommandations et le ciblage publicitaire.\n\n**Droits de l'utilisateur sur les données:** L'utilisateur peut accéder et télécharger ses données, mais le contrôle granulaire des partages reste limité.",
            justification: "Collecte large de données avec un certain niveau de transparence, mais options de contrôle limitées."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "moyen",
            score: 68,
            summary: "Partage de données avec des partenaires publicitaires et des fournisseurs de services...",
            fullContent: "**Partenaires de partage:** Spotify partage des données avec des partenaires publicitaires et analytiques.\n\n**Revente à des tiers:** Pas de revente directe, mais partage étendu avec des tiers pour des finalités commerciales.\n\n**Transferts internationaux:** Les données peuvent être transférées hors de l'UE avec des garanties contractuelles.",
            justification: "Partage large avec des tiers pour des finalités publicitaires, mais sans revente directe."
          },
          {
            id: "abusive",
            title: "Clauses abusives ou déséquilibrées",
            severity: "moyen",
            score: 75,
            summary: "Modification unilatérale des conditions avec notification 30 jours à l'avance...",
            fullContent: "**Droits de recours limités:** Les options de recours sont limitées par des clauses d'arbitrage obligatoire.\n\n**Modifications unilatérales:** Spotify peut modifier les conditions avec un préavis de 30 jours, mais l'utilisateur doit accepter pour continuer.\n\n**Limitations de responsabilité:** Limitations étendues de la responsabilité de Spotify en cas de problème technique.",
            justification: "Clauses standard du secteur mais déséquilibrées en faveur du fournisseur de service."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "moyen",
            score: 72,
            summary: "Conservation des données pendant la durée du compte et jusqu'à 2 ans après fermeture...",
            fullContent: "**Durée de conservation:** Les données sont conservées pendant l'utilisation du service et jusqu'à 2 ans après la fermeture du compte.\n\n**Conditions de suppression:** La suppression complète nécessite une demande explicite et peut prendre jusqu'à 90 jours.",
            justification: "Durée de conservation relativement longue après fermeture du compte."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "bas",
            score: 78,
            summary: "Droit de rétractation de 14 jours pour les abonnements payants...",
            fullContent: "**Droit de rétractation:** 14 jours pour les nouveaux abonnements conformément à la loi européenne.\n\n**Médiation et litiges:** Accès à une plateforme de médiation européenne pour résoudre les litiges.\n\n**Juridiction compétente:** Selon le pays de résidence de l'utilisateur.",
            justification: "Respect des droits européens de rétractation et accès à la médiation."
          }
        ],
        isFirstAnalysis: true,
        summary: "Première analyse des CGV de Spotify. Score de 72/100 reflétant des conditions équilibrées avec quelques points d'attention concernant le partage de données et les clauses de modification unilatérale."
      }
    ]
  },
  "6": {
    id: "6",
    name: "Dropbox",
    url: "https://www.dropbox.com/terms",
    versions: [
      {
        id: "v1",
        date: "18/03/2026",
        score: 68,
        changes: [],
        clauses: [
          {
            id: "personal_data",
            title: "Collecte et utilisation des données personnelles",
            severity: "moyen",
            score: 65,
            summary: "Dropbox collecte des métadonnées sur les fichiers et l'activité utilisateur...",
            fullContent: "**Données collectées:** Dropbox collecte des métadonnées sur vos fichiers (noms, tailles, dates), votre activité (connexions, partages), et des informations sur vos appareils.\n\n**Méthodes d'utilisation:** Ces données sont utilisées pour améliorer le service, la sécurité, et à des fins d'analyse.\n\n**Droits de l'utilisateur sur les données:** Accès et portabilité des données disponibles, mais le contrôle sur l'utilisation analytique reste limité.",
            justification: "Collecte étendue de métadonnées avec transparence modérée sur les usages analytiques."
          },
          {
            id: "third_party",
            title: "Revente ou partage avec des tiers",
            severity: "moyen",
            score: 70,
            summary: "Partage avec des prestataires de services et possibilité de transferts internationaux...",
            fullContent: "**Partenaires de partage:** Dropbox partage des données avec des prestataires tiers pour l'hébergement, l'analyse et le support client.\n\n**Revente à des tiers:** Pas de revente directe, mais partage avec des partenaires commerciaux dans certains cas.\n\n**Transferts internationaux:** Les données peuvent être stockées et traitées dans plusieurs pays avec des garanties contractuelles.",
            justification: "Partage avec des tiers prestataires avec des garanties, mais manque de granularité sur les partenaires."
          },
          {
            id: "abusive",
            title: "Clauses abusives ou déséquilibrées",
            severity: "moyen",
            score: 65,
            summary: "Limitations étendues de responsabilité et droit de suspension de compte...",
            fullContent: "**Droits de recours limités:** Clause d'arbitrage obligatoire pour les résidents américains.\n\n**Modifications unilatérales:** Dropbox peut modifier les conditions avec notification préalable, mais la poursuite de l'utilisation vaut acceptation.\n\n**Limitations de responsabilité:** Limitations très larges de la responsabilité de Dropbox, y compris pour la perte de données.",
            justification: "Clauses fortement déséquilibrées en faveur de Dropbox, notamment sur la responsabilité en cas de perte de données."
          },
          {
            id: "retention",
            title: "Durée de conservation des données",
            severity: "moyen",
            score: 70,
            summary: "Conservation des données tant que le compte est actif et selon les besoins légaux après suppression...",
            fullContent: "**Durée de conservation:** Les données sont conservées pendant toute la durée du compte actif.\n\n**Conditions de suppression:** Après suppression du compte, certaines données peuvent être conservées pour des besoins légaux ou opérationnels sans durée précise.",
            justification: "Durée de conservation imprécise après suppression du compte, ce qui peut poser des questions sur la conformité RGPD."
          },
          {
            id: "recourse",
            title: "Droits de recours et de rétractation",
            severity: "moyen",
            score: 72,
            summary: "Droit de rétractation pour les résidents européens, arbitrage obligatoire pour les résidents américains...",
            fullContent: "**Droit de rétractation:** 14 jours pour les utilisateurs de l'UE conformément à la loi européenne.\n\n**Médiation et litiges:** Arbitrage obligatoire pour les résidents des États-Unis, litiges devant tribunaux pour les autres.\n\n**Juridiction compétente:** San Francisco pour les résidents américains, tribunaux locaux pour les résidents européens.",
            justification: "Droits de recours variables selon la localisation, arbitrage obligatoire aux États-Unis peut limiter les droits."
          }
        ],
        isFirstAnalysis: true,
        summary: "Première analyse des CGV de Dropbox. Score de 68/100 reflétant des conditions acceptables mais avec plusieurs clauses déséquilibrées concernant la responsabilité et la conservation des données."
      }
    ]
  }
};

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

export default function HistoryDetail({ id }: { id: string }) {
  // State management
  const [expandedVersions, setExpandedVersions] = useState<Record<string, boolean>>({});
  const [showAllClauses, setShowAllClauses] = useState<Record<string, boolean>>({});
  const [expandedClauses, setExpandedClauses] = useState<Record<string, Record<string, boolean>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{ name: string; url: string; versions: Version[] } | null>(null);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // First, get the report by ID to find the site name
        const report = await getReportById(parseInt(id));
        const siteName = report.site;

        // Then, get all reports for this site
        const siteReports = await getReportsBySite(siteName);

        // Sort by date (newest first)
        const sortedReports = siteReports.sort((a, b) => 
          new Date(b.analyzed_at).getTime() - new Date(a.analyzed_at).getTime()
        );

        // Transform reports into versions format
        const versions: Version[] = sortedReports.map((report, index) => {
          const date = new Date(report.analyzed_at);
          const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
          
          // Group clauses by type and merge duplicates
          const clausesByType = new Map<string, typeof report.clauses[0][]>();
          report.clauses.forEach(clause => {
            if (!clausesByType.has(clause.type)) {
              clausesByType.set(clause.type, []);
            }
            clausesByType.get(clause.type)!.push(clause);
          });
          
          // Create clauses for all expected types, including missing ones
          const clauses: ClauseAnalysis[] = expectedClauseTypes.map(type => {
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

          // Calculate changes compared to previous version (if not the oldest)
          const changes: Change[] = [];
          const isFirstVersion = index === sortedReports.length - 1;
          
          if (!isFirstVersion) {
            const previousReport = sortedReports[index + 1];
            
            // Compare scores
            if (report.global_score !== previousReport.global_score) {
              changes.push({
                clause: "Score global",
                content: `Le score est passé de ${previousReport.global_score}/100 à ${report.global_score}/100`,
                severity: report.global_score > previousReport.global_score ? "bas" : "haut",
                previousSeverity: "moyen",
              });
            }
            
            // Compare clauses
            const currentClauseTypes = new Set(report.clauses.map(c => c.type));
            const previousClauseTypes = new Set(previousReport.clauses.map(c => c.type));
            
            // Check for severity changes and new clauses
            report.clauses.forEach(currentClause => {
              const prevClause = previousReport.clauses.find(c => c.type === currentClause.type);
              
              if (!prevClause) {
                // New clause detected
                changes.push({
                  clause: clauseTitles[currentClause.type] || currentClause.type,
                  content: `Nouvelle clause détectée`,
                  severity: mapSeverity(currentClause.severity),
                  previousSeverity: "bas",
                });
              } else if (prevClause.severity !== currentClause.severity) {
                // Severity changed
                changes.push({
                  clause: clauseTitles[currentClause.type] || currentClause.type,
                  content: `La sévérité a changé de ${mapSeverity(prevClause.severity)} à ${mapSeverity(currentClause.severity)}`,
                  severity: mapSeverity(currentClause.severity),
                  previousSeverity: mapSeverity(prevClause.severity),
                });
              }
            });
            
            // Check for removed clauses
            previousReport.clauses.forEach(prevClause => {
              if (!currentClauseTypes.has(prevClause.type)) {
                changes.push({
                  clause: clauseTitles[prevClause.type] || prevClause.type,
                  content: `Clause retirée ou non détectée`,
                  severity: "bas",
                  previousSeverity: mapSeverity(prevClause.severity),
                });
              }
            });
          }

          return {
            id: `v${index + 1}`,
            date: formattedDate,
            score: report.global_score,
            changes,
            clauses,
            isFirstAnalysis: isFirstVersion,
            summary: isFirstVersion ? `Première analyse du site ${siteName}` : undefined,
          };
        });

        setData({
          name: siteName,
          url: siteName,
          versions,
        });
      } catch (err) {
        console.error('Error fetching history detail:', err);
        setError('Erreur lors du chargement de l\'historique');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex justify-center">
            <div className="w-8 h-8 border-4 border-zinc-800 border-t-white rounded-full animate-spin"></div>
          </div>
        </main>
      </div>
    );
  }

  // Error or no data state
  if (error || !data) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)] selection:bg-zinc-800">
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h1 className="text-2xl font-bold text-white mb-4">
            {error ? 'Erreur' : 'Site introuvable'}
          </h1>
          <p className="text-zinc-400 mb-8">
            {error || 'L\'historique pour ce site n\'existe pas ou a été supprimé.'}
          </p>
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

  const toggleShowAllClauses = (versionId: string) => {
    setShowAllClauses(prev => ({
      ...prev,
      [versionId]: !prev[versionId]
    }));
  };

  const toggleClause = (versionId: string, clauseId: string) => {
    setExpandedClauses(prev => ({
      ...prev,
      [versionId]: {
        ...prev[versionId],
        [clauseId]: !prev[versionId]?.[clauseId]
      }
    }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "bas": return "text-green-400 bg-green-400/10 border-green-400/20";
      case "moyen": return "text-orange-400 bg-orange-400/10 border-orange-400/20";
      case "haut": return "text-red-400 bg-red-400/10 border-red-400/20";
      default: return "text-zinc-400 bg-zinc-800 border-zinc-700";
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
          {data.versions.map((version: Version) => {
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
                      version.score >= 50 ? "bg-orange-500/10 text-orange-400 border-orange-500/20" :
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
                    {/* Toggle between Changes and Full Clause Analysis */}
                    {!showAllClauses[version.id] ? (
                      // Show Changes by default
                      <>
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
                        ) : version.isFirstAnalysis ? (
                          <div className="mt-4 py-6 bg-zinc-950/30 rounded-xl border border-zinc-800/30 px-6">
                            <p className="text-sm text-zinc-400 leading-relaxed">
                              {version.summary}
                            </p>
                          </div>
                        ) : (
                          <div className="mt-4 text-center py-8 bg-zinc-950/30 rounded-xl border border-zinc-800/30 border-dashed">
                            <p className="text-zinc-500 text-sm">Aucune modification détectée par rapport à la version précédente.</p>
                          </div>
                        )}
                        
                        {/* "Voir tout" button to show full clause analysis */}
                        {version.clauses && version.clauses.length > 0 && (
                          <div className="mt-6 flex justify-center">
                            <button
                              onClick={() => toggleShowAllClauses(version.id)}
                              className="px-4 py-2 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                            >
                              Voir tout le rapport
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      // Show Full Clause Analysis
                      <>
                        <div className="space-y-3 mt-4">
                          {version.clauses?.map((clause: ClauseAnalysis) => {
                            const isClauseExpanded = expandedClauses[version.id]?.[clause.id];
                            const isPlaceholder = clause.justification === "Clause non détectée ou non applicable";
                            
                            return (
                              <div 
                                key={clause.id}
                                className="bg-zinc-950/40 border border-zinc-800/60 rounded-xl overflow-hidden transition-all"
                              >
                                {/* Clause Header */}
                                <button 
                                  onClick={() => toggleClause(version.id, clause.id)}
                                  className="w-full px-5 py-4 flex items-start gap-3 hover:bg-zinc-800/20 transition-colors text-left"
                                >
                                  {/* Severity Dot */}
                                  <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1.5 shadow-lg ${
                                    isPlaceholder ? 'bg-red-500' : 
                                    clause.severity === "haut" ? 'bg-red-500' :
                                    clause.severity === "moyen" ? 'bg-orange-500' :
                                    'bg-green-500'
                                  }`}></div>
                                  
                                  <div className="flex-1">
                                    <div className="flex items-start justify-between gap-4 mb-1">
                                      <h4 className="text-sm sm:text-base font-medium text-white flex-1">
                                        {clause.title}
                                      </h4>
                                      
                                      <div className="flex items-center gap-3">
                                        {/* Expand Arrow */}
                                        <svg className={`w-4 h-4 text-zinc-400 transition-transform flex-shrink-0 ${isClauseExpanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                                        </svg>
                                      </div>
                                    </div>
                                    
                                    {/* Summary (always visible when not expanded) */}
                                    {!isClauseExpanded && (
                                      <p className="text-xs text-zinc-400 line-clamp-2">
                                        {clause.summary}
                                      </p>
                                    )}
                                  </div>
                                </button>

                                {/* Expanded Clause Content */}
                                {isClauseExpanded && (
                                  <div className="px-5 pb-4 border-t border-zinc-800/30">
                                    <div className="mt-3 space-y-3">
                                      
                                      {/* Full Content */}
                                      <div>
                                        <h5 className="text-xs font-semibold text-zinc-300 mb-2">Contenu détaillé :</h5>
                                        <div className="bg-zinc-900/50 rounded-lg p-3 border border-zinc-800/40">
                                          <div className="text-xs text-zinc-400 leading-relaxed space-y-2">
                                            {clause.fullContent.split('\n\n').map((section, idx) => {
                                              const [title, ...content] = section.split(':');
                                              if (title.startsWith('**') && title.endsWith('**')) {
                                                return (
                                                  <div key={idx}>
                                                    <h6 className="font-semibold text-zinc-300 mb-1 text-xs">
                                                      {title.replace(/\*\*/g, '')}
                                                    </h6>
                                                    <p className="text-zinc-400 pl-3 text-xs">
                                                      {content.join(':').trim()}
                                                    </p>
                                                  </div>
                                                );
                                              }
                                              return <p key={idx} className="text-xs">{section}</p>;
                                            })}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Severity Level - only show if not placeholder */}
                                      {!isPlaceholder && (
                                        <div className="flex items-center gap-2">
                                          <span className="text-xs font-medium text-zinc-300">Niveau de sévérité :</span>
                                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${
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
                                        <h5 className="text-xs font-semibold text-zinc-300 mb-2">Justification du score :</h5>
                                        <p className="text-xs text-zinc-400 italic">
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
                        
                        {/* "Masquer" button to go back to changes view */}
                        <div className="mt-6 flex justify-center">
                          <button
                            onClick={() => toggleShowAllClauses(version.id)}
                            className="px-4 py-2 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 rounded-lg text-sm font-medium text-zinc-300 hover:text-white transition-colors"
                          >
                            Masquer le rapport complet
                          </button>
                        </div>
                      </>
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
