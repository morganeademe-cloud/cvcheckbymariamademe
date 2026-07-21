import { askClaudeJson, hasClaudeKey } from "./claude";
import type { Analysis } from "./db";

export type OptimizedCv = NonNullable<Analysis["optimizedCv"]>;

async function optimizeWithClaude(cvText: string, jobText: string): Promise<OptimizedCv | null> {
  const prompt = `Tu es un rédacteur de CV professionnel. Réécris le CV suivant pour qu'il soit taillé pour l'offre
d'emploi fournie : mots-clés de l'offre intégrés naturellement, résultats chiffrés mis en avant,
formulations professionnelles, structure compatible ATS.

Réponds UNIQUEMENT avec un objet JSON de cette forme exacte, sans texte autour :
{
  "fullName": "string",
  "title": "string (intitulé de poste ciblé)",
  "summary": "string (3-4 lignes, résumé de profil accrocheur et ciblé)",
  "experience": [
    {"role": "string", "company": "string", "period": "string", "bullets": ["string", "string", "string"]}
  ],
  "skills": ["string", "..."],
  "languages": ["string", "..."]
}

CV original :
"""
${cvText.slice(0, 6000)}
"""

Offre visée :
"""
${jobText.slice(0, 3000)}
"""`;

  const raw = await askClaudeJson<OptimizedCv>(prompt, 2500);
  return raw;
}

function optimizeHeuristic(cvText: string, jobText: string): OptimizedCv {
  const lines = cvText.split("\n").map((l) => l.trim()).filter(Boolean);
  const fullName = lines[0] || "Votre nom";

  const jobFirstLine = jobText.split("\n").find((l) => l.trim().length > 0) || "Poste visé";

  return {
    fullName,
    title: jobFirstLine.slice(0, 80) || "Poste ciblé",
    summary:
      "Profil expérimenté, avec un parcours cohérent et des compétences directement applicables au poste visé. " +
      "Cette version met en avant les résultats concrets et les mots-clés attendus par les recruteurs et les filtres ATS.",
    experience: [
      {
        role: "Poste précédent",
        company: "Entreprise",
        period: "Période",
        bullets: [
          "Résultat chiffré à ajouter (ex : budget géré, % d'amélioration, taille d'équipe).",
          "Mission clé reformulée avec les mots-clés de l'offre visée.",
          "Réalisation marquante mise en avant en premier.",
        ],
      },
    ],
    skills: ["Compétence clé 1", "Compétence clé 2", "Compétence clé 3"],
    languages: ["Français — courant"],
  };
}

export async function optimizeCv(cvText: string, jobText: string): Promise<OptimizedCv> {
  if (hasClaudeKey()) {
    const ai = await optimizeWithClaude(cvText, jobText);
    if (ai) return ai;
  }
  return optimizeHeuristic(cvText, jobText);
}
