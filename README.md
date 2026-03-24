# CGV Reader - Frontend

Ce projet est l'interface web de l'application **CGV Reader**, développée dans le cadre du Hackathon. L'application permet aux utilisateurs d'analyser, de comprendre et de suivre l'historique des modifications des Conditions Générales de Vente (CGV) de différents sites web.

## 🚀 Technologies utilisées

Ce projet a été initialisé avec [Next.js](https://nextjs.org) et utilise les technologies suivantes :

- **Framework** : [Next.js 15](https://nextjs.org/) (App Router)
- **Langage** : [TypeScript](https://www.typescriptlang.org/)
- **Styling** : [Tailwind CSS](https://tailwindcss.com/)
- **Gestion de formulaires** : [Formik](https://formik.org/) & [Yup](https://github.com/jquense/yup)
- **Authentification** : Gestion JWT via `chrome.storage` (compatible extension web) et `localStorage` (fallback web).

## 📁 Structure du projet

La structure principale du projet se trouve dans le dossier `src/` :

- `app/` : Contient les routes de l'application (Next.js App Router).
  - `/login` : Page de connexion.
  - `/register` : Page de création de compte.
  - `/dashboard` : Tableau de bord principal (page d'accueil après connexion).
  - `/report` : Page du dernier rapport d'analyse.
  - `/history` : Liste de l'historique des analyses.
  - `/history/[id]` : Détails de l'historique d'un site spécifique.
- `components/` : Composants React réutilisables (Navbar, AuthForm, History, etc.).
- `utils/` : Fonctions utilitaires (ex: `auth.ts` pour la gestion du token JWT).
- `styles/` : Fichiers CSS globaux.

## 🛠️ Installation et lancement

1. **Cloner le dépôt** (si ce n'est pas déjà fait) :
   ```bash
   git clone https://git.hackathon26.alt-tech.bzh/niji/front.git
   cd front
   ```

2. **Installer les dépendances** :
   ```bash
   npm install
   ```

3. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```

4. **Accéder à l'application** :
   Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

## 🔒 Authentification (Mode Test)

Actuellement, l'application utilise un système d'authentification mocké (simulé) en attendant la connexion à l'API backend :
- Vous pouvez entrer n'importe quelle adresse email valide et un mot de passe (min. 8 caractères) sur la page `/login` ou `/register`.
- Un faux token JWT sera généré et sauvegardé pour vous permettre d'accéder aux routes protégées (`/dashboard`, `/history`, etc.).
- La case "Rester connecté.e" détermine si le token est sauvegardé de manière persistante ou uniquement pour la session en cours.

## 🔗 Intégration API (À venir)

Pour connecter l'application au backend réel, les modifications suivantes devront être apportées :
1. **Authentification** : Remplacer le `setTimeout` dans `src/components/AuthForm.tsx` par un véritable appel API (ex: `fetch('/api/login')`).
2. **Historique** : Remplacer `mockHistoryData` dans `src/components/History.tsx` par un appel API récupérant la liste des sites.
3. **Détails Historique** : Remplacer `mockDatabase` dans `src/components/HistoryDetail.tsx` par un appel API récupérant l'historique spécifique d'un ID.

---

*Projet généré avec `create-next-app`.*
