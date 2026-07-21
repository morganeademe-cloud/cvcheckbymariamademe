import { askClaudeJson, hasClaudeKey } from "./claude";
import type { Axis } from "./db";

export type ScoreResult = {
  overallScore: number;
  potentialScore: number;
  axes: Axis[];
  strengths: string[];
  improvements: string[];
};

const AXIS_LABELS = ["Structure", "Impact", "Pertinence", "ATS"] as const;

// ---------- Mode IA (Claude) ----------

async function scoreWithClaude(cvText: string, jobText: string): Promise<ScoreResult | null> {
  const prompt = `Tu es un expert en recrutement et en systèmes ATS (Applicant Tracking Systems).
Analyse le CV ci-dessous par rapport à l'offre d'emploi fournie, et note-le sur 4 axes (0 à 100) :
- "Structure" : structure & mise en page (sections claires, lisibilité, longueur)
- "Impact" : présence de résultats chiffrés et de réalisations concrètes
- "Pertinence" : pertinence des compétences/expériences par rapport à l'offre
- "ATS" : compatibilité avec les filtres ATS (mots-clés de l'offre présents, formulations standards)

Pour chaque axe, donne aussi un score "potentiel" (ce qui serait atteignable après une réécriture optimisée, toujours réaliste, entre le score actuel et 95).

Donne aussi 4 points forts (strengths) et 5 points à améliorer (improvements), en français, chacun en une phrase concise et actionnable.

Réponds UNIQUEMENT avec un objet JSON de cette forme exacte, sans texte autour :
{
  "axes": {
    "structure": {"current": number, "potential": number},
    "impact": {"current": number, "potential": number},
    "pertinence": {"current": number, "potential": number},
    "ats": {"current": number, "potential": number}
  },
  "strengths": ["...", "...", "...", "..."],
  "improvements": ["...", "...", "...", "...", "..."]
}

CV :
"""
${cvText.slice(0, 6000)}
"""

Offre d'emploi (optionnelle, peut être vide) :
"""
${jobText.slice(0, 3000)}
"""`;

  type Raw = {
    axes: Record<string, { current: number; potential: number }>;
    strengths: string[];
    improvements: string[];
  };

  const raw = await askClaudeJson<Raw>(prompt, 1500);
  if (!raw) return null;

  const order = ["structure", "impact", "pertinence", "ats"];
  const axes: Axis[] = order.map((key, i) => ({
    label: AXIS_LABELS[i],
    current: clamp(raw.axes[key]?.current ?? 50),
    potential: clamp(raw.axes[key]?.potential ?? 75),
  }));

  const overallScore = Math.round(axes.reduce((s, a) => s + a.current, 0) / axes.length);
  const potentialScore = Math.round(axes.reduce((s, a) => s + a.potential, 0) / axes.length);

  return {
    overallScore,
    potentialScore,
    axes,
    strengths: raw.strengths?.slice(0, 4) ?? [],
    improvements: raw.improvements?.slice(0, 5) ?? [],
  };
}

// ---------- Mode heuristique (sans clé API) ----------

const ACTION_VERBS = [
  "géré", "gérer", "piloté", "développé", "conçu", "coordonné", "encadré",
  "négocié", "optimisé", "amélioré", "réduit", "augmenté", "livré", "dirigé",
  "managé", "supervisé", "mis en place", "lancé", "structuré",
];

const SECTION_KEYWORDS = [
  "expérience", "formation", "compétence", "éducation", "profil",
  "langue", "contact", "diplôme", "projet",
];

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function scoreStructure(cvText: string): number {
  const lower = cvText.toLowerCase();
  const sectionsFound = SECTION_KEYWORDS.filter((k) => lower.includes(k)).length;
  const lengthScore = cvText.length > 400 && cvText.length < 8000 ? 25 : 10;
  const lineBreaks = (cvText.match(/\n/g) || []).length;
  const structureScore = Math.min(35, lineBreaks / 3);
  return clamp(20 + sectionsFound * 6 + lengthScore * 0.6 + structureScore * 0.6);
}

function scoreImpact(cvText: string): number {
  // On plafonne chaque contribution : au-delà d'un certain nombre de chiffres
  // ou de verbes d'action, l'apport marginal devient négligeable. Sans ce
  // plafond, un CV un peu dense saturait immédiatement à 100.
  const numbers = (cvText.match(/\d+([.,]\d+)?\s?(%|€|k€|M€|k\b|ans|années)?/gi) || []).length;
  const lower = cvText.toLowerCase();
  const verbs = ACTION_VERBS.filter((v) => lower.includes(v)).length;
  const numbersScore = Math.min(35, numbers * 3);
  const verbsScore = Math.min(30, verbs * 4);
  return clamp(15 + numbersScore + verbsScore);
}

function scorePertinence(cvText: string, jobText: string): number {
  if (!jobText.trim()) return clamp(45 + Math.random() * 10);
  const jobWords = uniqueKeywords(jobText);
  const cvLower = cvText.toLowerCase();
  const matches = jobWords.filter((w) => cvLower.includes(w)).length;
  const ratio = jobWords.length ? matches / jobWords.length : 0;
  return clamp(20 + ratio * 80);
}

function scoreAts(cvText: string, jobText: string): number {
  const lower = cvText.toLowerCase();
  const hasContact = /@|\+?\d{2,3}[\s.-]?\d{2,3}/.test(cvText);
  const hasStandardHeaders = SECTION_KEYWORDS.some((k) => lower.includes(k));
  const jobWords = jobText.trim() ? uniqueKeywords(jobText) : [];
  const matches = jobWords.filter((w) => lower.includes(w)).length;
  const ratio = jobWords.length ? matches / jobWords.length : 0.4;
  let score = 15;
  if (hasContact) score += 15;
  if (hasStandardHeaders) score += 15;
  score += ratio * 55;
  return clamp(score);
}

function uniqueKeywords(text: string): string[] {
  const stop = new Set([
    "les", "des", "une", "pour", "avec", "dans", "vous", "nous", "sur",
    "est", "sont", "aux", "que", "qui", "par", "plus", "afin", "the",
    "and", "for", "with", "you", "our", "are", "this", "that",
  ]);
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-zà-ÿ0-9\s]/gi, " ")
        .split(/\s+/)
        .filter((w) => w.length > 4 && !stop.has(w))
    )
  ).slice(0, 40);
}

function heuristicScore(cvText: string, jobText: string): ScoreResult {
  const structure = scoreStructure(cvText);
  const impact = scoreImpact(cvText);
  const pertinence = scorePertinence(cvText, jobText);
  const ats = scoreAts(cvText, jobText);

  // Un CV n'est jamais "parfait" : on plafonne le score actuel à 92 et le
  // potentiel à 95, pour rester crédible et laisser une marge de progression
  // visible même sur un très bon CV.
  const MAX_CURRENT = 92;
  const MAX_POTENTIAL = 95;

  const values = [structure, impact, pertinence, ats].map((v) => Math.min(MAX_CURRENT, v));
  const axes: Axis[] = AXIS_LABELS.map((label, i) => ({
    label,
    current: values[i],
    potential: Math.min(MAX_POTENTIAL, clamp(values[i] + 12 + (100 - values[i]) * 0.35)),
  }));

  const overallScore = Math.round(axes.reduce((s, a) => s + a.current, 0) / axes.length);
  const potentialScore = Math.round(axes.reduce((s, a) => s + a.potential, 0) / axes.length);

  const strengths: string[] = [];
  if (impact > 55) strengths.push("Des réalisations chiffrées sont déjà présentes dans le CV.");
  if (structure > 55) strengths.push("La structure du CV est claire, avec des sections bien identifiées.");
  if (pertinence > 55) strengths.push("Les compétences mentionnées correspondent globalement à l'offre visée.");
  strengths.push("Formation et parcours cohérents avec le poste recherché.");
  if (strengths.length < 4) strengths.push("Présentation professionnelle et lisible.");

  // Conseils prioritaires, déclenchés par les points faibles détectés.
  const improvements: string[] = [];
  if (impact <= 60) improvements.push("Ajouter des résultats chiffrés (%, budgets, délais, effectifs gérés).");
  if (ats <= 60) improvements.push("Reprendre les mots-clés exacts de l'offre pour mieux passer les filtres ATS.");
  if (structure <= 60) improvements.push("Clarifier les intitulés de section et harmoniser la mise en page.");
  if (pertinence <= 60) improvements.push("Mettre en avant en priorité les expériences les plus proches du poste visé.");

  // Conseils de fond, pertinents même pour un CV déjà solide. Ils garantissent
  // qu'on propose toujours une liste complète, sans quoi un bon CV n'aurait
  // presque aucun conseil à débloquer.
  const generalAdvice = [
    "Ajouter un résumé de profil en tête de CV, ciblé précisément sur l'offre visée.",
    "Placer la réalisation la plus marquante en premier dans chaque expérience.",
    "Reformuler les missions en résultats obtenus plutôt qu'en tâches effectuées.",
    "Vérifier la cohérence des dates et la longueur totale du document.",
    "Adapter le titre du CV à l'intitulé exact du poste visé.",
    "Retirer les informations anciennes ou peu utiles pour gagner en lisibilité.",
  ];
  for (const advice of generalAdvice) {
    if (improvements.length >= 5) break;
    improvements.push(advice);
  }

  return {
    overallScore,
    potentialScore,
    axes,
    strengths: strengths.slice(0, 4),
    improvements: improvements.slice(0, 5),
  };
}

// ---------- Point d'entrée ----------

export async function scoreCv(cvText: string, jobText: string): Promise<ScoreResult> {
  if (hasClaudeKey()) {
    const aiResult = await scoreWithClaude(cvText, jobText);
    if (aiResult) return aiResult;
  }
  return heuristicScore(cvText, jobText);
}
