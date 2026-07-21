import { redirect } from "next/navigation";
import { getAnalysis } from "@/lib/db";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const dynamic = "force-dynamic";

export default function OptimizedPage({ params }: { params: { id: string } }) {
  const analysis = getAnalysis(params.id);
  if (!analysis) redirect("/");
  if (!analysis.paid || !analysis.optimizedCv) redirect(`/result/${params.id}`);

  const cv = analysis.optimizedCv;

  return (
    <main className="min-h-screen bg-cream">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 py-12">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-[#1E6F56]/10 px-3 py-1 text-xs font-semibold text-[#1E6F56]">
            ✓ Paiement confirmé
          </span>
          <span className="text-sm text-navy/50">{analysis.fileName}</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-navy">Ton CV optimisé est prêt</h1>
        <p className="mt-1 text-navy/60">
          Score {analysis.overallScore} → <span className="font-semibold text-[#1E6F56]">{analysis.potentialScore}</span>
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Avant */}
          <div className="rounded-2xl border border-navy/10 bg-white p-6 opacity-70">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-navy/50">CV actuel</p>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap font-sans text-xs text-navy/70">
              {analysis.cvText.slice(0, 1500)}
              {analysis.cvText.length > 1500 ? "…" : ""}
            </pre>
          </div>

          {/* Après */}
          <div className="rounded-2xl border-2 border-gold bg-white p-6 shadow-lg shadow-gold/10">
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gold">
              ✨ CV optimisé
            </p>
            <h2 className="text-xl font-bold text-navy">{cv.fullName}</h2>
            <p className="text-sm font-medium text-gold">{cv.title}</p>
            <p className="mt-3 text-sm text-navy/70">{cv.summary}</p>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">Expérience</p>
              {cv.experience.map((exp, i) => (
                <div key={i} className="mt-3">
                  <p className="text-sm font-semibold text-navy">
                    {exp.role} — {exp.company}
                  </p>
                  <p className="text-xs text-navy/50">{exp.period}</p>
                  <ul className="mt-1.5 space-y-1">
                    {exp.bullets.map((b, j) => (
                      <li key={j} className="flex gap-2 text-sm text-navy/70">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-navy/40" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {cv.skills.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">Compétences</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {cv.skills.map((s, i) => (
                    <span key={i} className="rounded-full bg-cream px-3 py-1 text-xs font-medium text-navy">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <a
          href={`/api/optimized/${analysis.id}/pdf`}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-navy px-8 py-3.5 font-semibold text-cream transition hover:bg-navy-light"
        >
          ⬇ Télécharger le PDF
        </a>
      </div>
      <Footer />
    </main>
  );
}
