"use client";

import { useState } from "react";
import type { Analysis } from "@/lib/db";
import ScoreGauge from "./ScoreGauge";
import RadarChart from "./RadarChart";
import ProgressBar from "./ProgressBar";

const PRICE_LABEL = "27 €";

export default function ScoreDashboard({ analysis }: { analysis: Analysis }) {
  const [loading, setLoading] = useState(false);

  async function unlock() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ analysisId: analysis.id }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-bold text-navy">Résultat de ton scoring</h1>
      <p className="mt-1 text-navy/60">CV analysé : {analysis.fileName}</p>

      <div className="mt-8 rounded-2xl border border-navy/10 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center gap-10 sm:flex-row sm:items-start sm:justify-between">
          <ScoreGauge score={analysis.overallScore} potential={analysis.potentialScore} />
          <RadarChart axes={analysis.axes} />
        </div>

        <div className="mt-10 space-y-6">
          {analysis.axes.map((axis) => (
            <ProgressBar
              key={axis.label}
              label={
                axis.label === "Structure"
                  ? "Structure & mise en page"
                  : axis.label === "Impact"
                  ? "Résultats chiffrés"
                  : axis.label === "Pertinence"
                  ? "Pertinence des compétences"
                  : "Compatibilité ATS"
              }
              current={axis.current}
              potential={axis.potential}
            />
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-navy/10 bg-white p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Points forts</h2>
          <ul className="mt-4 space-y-3">
            {analysis.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-navy/80">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1E6F56]" />
                {s}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative rounded-2xl border border-navy/10 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-navy/60">Points à améliorer</h2>
            <span className="text-xs font-medium text-navy/40">🔒 {analysis.improvements.length} conseils</span>
          </div>
          <ul className="mt-4 space-y-3 blur-sm select-none">
            {analysis.improvements.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-navy/80">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E5584A]" />
                {s}
              </li>
            ))}
          </ul>
          <button
            onClick={unlock}
            disabled={loading}
            className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline"
          >
            🔒 Débloquer tous les conseils en détail
          </button>
        </div>
      </div>

      <div className="mt-10 rounded-2xl bg-navy p-8 text-center text-cream">
        <div className="flex items-center justify-center gap-3 text-3xl font-bold">
          <span>{analysis.overallScore}</span>
          <span className="text-gold">→</span>
          <span className="text-[#5FD3A6]">{analysis.potentialScore}</span>
          <span className="rounded-full bg-cream/10 px-3 py-1 text-sm font-semibold">
            +{analysis.potentialScore - analysis.overallScore} pts
          </span>
        </div>
        <h3 className="mt-4 text-xl font-bold">Ton CV optimisé est prêt à être généré</h3>
        <ul className="mx-auto mt-4 max-w-sm space-y-1 text-left text-sm text-cream/80">
          <li>✓ Réécrit pour ton offre d&apos;emploi</li>
          <li>✓ Optimisé pour passer les filtres ATS</li>
          <li>✓ PDF prêt à envoyer en 2 minutes</li>
        </ul>
        <button
          onClick={unlock}
          disabled={loading}
          className="mt-6 w-full max-w-sm rounded-full bg-gold py-3.5 font-semibold text-navy transition hover:bg-gold-light disabled:opacity-60"
        >
          {loading ? "Redirection…" : `Débloquer mon CV optimisé — ${PRICE_LABEL}`}
        </button>
        <p className="mt-3 text-xs text-cream/50">Paiement sécurisé · Données anonymisées · Prêt en 2 min</p>
      </div>
    </div>
  );
}
