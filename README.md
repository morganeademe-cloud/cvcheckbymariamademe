# CVcheckbyMariam

Clone fonctionnel du concept de [LifeUp](https://www.lifeup.ch) : un candidat dépose son CV, obtient
un scoring gratuit (structure, résultats chiffrés, pertinence, compatibilité ATS) avec un aperçu
"avant / après", puis débloque une version optimisée de son CV (réécrite pour une offre précise)
via un paiement unique.

Construit avec Next.js 14 (App Router) + TypeScript + Tailwind. Couleurs inspirées du branding
LinkedIn de Mariam (marine, or, crème).

## Fonctionne tout de suite, sans aucune clé

L'app démarre en **mode démo** par défaut :

- **Scoring** : sans clé Claude, un moteur heuristique note le CV (mots-clés, structure, verbes
  d'action, résultats chiffrés). Avec une clé, Claude fait une vraie analyse.
- **Paiement** : sans clés Stripe, le clic sur "Débloquer" simule un paiement réussi instantané.
  Avec des clés Stripe, un vrai Stripe Checkout est utilisé.
- **CV optimisé** : générée par Claude si une clé est présente, sinon un gabarit heuristique.

Ça permet de tester tout le parcours (upload → score → paiement → CV optimisé → PDF) sans rien
configurer.

## Installation

```bash
npm install
npm run dev
```

Ouvre http://localhost:3000.

## Passer en mode réel

Copie `.env.example` en `.env.local` et renseigne :

```bash
ANTHROPIC_API_KEY=sk-ant-...       # clé API Claude (console.anthropic.com)
STRIPE_SECRET_KEY=sk_live_...      # ou sk_test_... pour tester en mode test Stripe
STRIPE_WEBHOOK_SECRET=whsec_...    # optionnel, pour le webhook de confirmation
NEXT_PUBLIC_BASE_URL=https://tondomaine.com
UNLOCK_PRICE_CENTS=2700            # 27,00 €
```

Aucune clé n'est obligatoire individuellement : tu peux par exemple activer Claude sans activer
Stripe (le paiement restera simulé), ou l'inverse.

## Structure du projet

```
app/
  page.tsx                     Landing page (hero, upload, tarifs)
  result/[id]/page.tsx         Dashboard de scoring (gratuit)
  optimized/[id]/page.tsx      CV optimisé après paiement
  checkout/success/page.tsx    Confirme le paiement et lance la génération du CV
  api/analyze/route.ts         Upload + extraction + scoring
  api/checkout/route.ts        Création de la session de paiement
  api/checkout/webhook/route.ts Webhook Stripe (confirmation asynchrone)
  api/optimized/[id]/pdf/route.ts  Génération et téléchargement du PDF

lib/
  scoring.ts       Scoring IA (Claude) + heuristique de secours
  optimize.ts      Réécriture du CV IA + gabarit de secours
  parseCv.ts       Extraction de texte (PDF / Word / .txt)
  generatePdf.ts   Génération du PDF final (pdf-lib, sans dépendance lourde type Puppeteer)
  db.ts            Stockage (fichier JSON) des analyses
  claude.ts        Petit wrapper fetch pour l'API Anthropic
  stripe.ts        Petit wrapper fetch pour l'API Stripe

components/
  UploadForm, ScoreDashboard, RadarChart, ScoreGauge, ProgressBar, Navbar, Footer
```

## Choix techniques (et limites volontaires du MVP)

- **Pas de compte utilisateur.** Chaque analyse est identifiée par un identifiant unique (UUID)
  dans l'URL — pas de mot de passe à gérer pour tester le scoring gratuit, comme sur LifeUp.
  Pour un vrai lancement, ajoute une authentification (NextAuth, Clerk...) et un système de
  crédits par compte (LifeUp vend des "crédits d'optimisation", réutilisable sur plusieurs offres).
- **Stockage en fichier JSON** (`data/analyses.json`), pas de base de données. Suffisant pour une
  démo ou un petit volume ; à remplacer par Postgres/Supabase avant un vrai lancement (l'interface
  de `lib/db.ts` est volontairement simple à transposer).
- **Pas d'OCR sur les CV image (JPG/PNG).** Seuls PDF, Word (.docx) et texte brut sont analysés
  pour l'instant. L'ajout d'OCR (ex : Claude en vision, ou Tesseract) est un axe d'amélioration
  naturel.
- **PDF généré avec `pdf-lib`** (mise en page simple, texte + puces) plutôt qu'un rendu HTML→PDF
  pixel-perfect. Fonctionne bien pour un CV, mais une mise en page plus riche (colonnes, photo)
  demanderait un moteur de rendu HTML (Puppeteer) ou un template Word.
- **Le webhook Stripe ne vérifie pas la signature** (`STRIPE_WEBHOOK_SECRET` n'est pas encore
  utilisé pour valider `stripe-signature`). À durcir avant un usage en production réelle avec de
  l'argent — pour l'instant, la page de succès (`/checkout/success`) revérifie directement le
  statut de paiement auprès de Stripe, ce qui est déjà sûr pour un lancement en petit volume.

## Déploiement

Le plus simple : [Vercel](https://vercel.com) (gratuit pour démarrer). Connecte le repo, ajoute
les variables d'environnement ci-dessus dans les réglages du projet, et c'est en ligne.

Pense à configurer le webhook Stripe (`https://tondomaine.com/api/checkout/webhook`) dans le
dashboard Stripe une fois en ligne, pour l'événement `checkout.session.completed`.
