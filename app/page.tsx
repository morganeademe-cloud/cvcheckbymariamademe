import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import UploadForm from "@/components/UploadForm";

export default function Home() {
  return (
    <main className="bg-cream">
      <Navbar />

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:items-center">
        <div className="animate-fade-up">
          <p className="mb-4 inline-block rounded-full bg-navy/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-navy/60">
            Recrutement francophone & international
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-navy sm:text-5xl">
            Tu postules, encore et encore. Et toujours zéro entretien.
          </h1>
          <p className="mt-5 max-w-lg text-lg text-navy/70">
            Le problème, ce n&apos;est pas ton parcours : c&apos;est que ton CV n&apos;est ni taillé pour
            l&apos;offre, ni lu par les logiciels qui trient les candidatures. Je le réécris avec mon
            outil pour que tu sois enfin rappelé(e).
          </p>
          <div className="mt-8 flex flex-wrap gap-8 text-sm text-navy/60">
            <div><span className="block text-2xl font-bold text-navy">2 min</span>pour un CV optimisé</div>
            <div><span className="block text-2xl font-bold text-navy">0 carte</span>requise pour le scoring</div>
            <div><span className="block text-2xl font-bold text-navy">100%</span>anonymisé</div>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <UploadForm />
        </div>
      </section>

      {/* Problème */}
      <section id="comment-ca-marche" className="border-t border-navy/10 bg-white/60 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">La réalité du recrutement aujourd&apos;hui</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold text-navy">
            Aujourd&apos;hui, ton CV est d&apos;abord lu par une IA — pas par un humain.
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            <StatCard big="75%" label="Des CV triés par une IA avant le moindre œil humain" desc="Les logiciels ATS analysent et classent chaque candidature. Sans les bons mots-clés, tu es écarté(e) automatiquement." />
            <StatCard big="6 sec" label="Le temps qu'un recruteur t'accorde ensuite" desc="Une fois le filtre passé, il faut convaincre en un coup d'œil. Sinon, il passe au candidat suivant." />
            <StatCard big="1 CV" label="Le même document pour toutes les offres" desc="Un CV générique ne parle à aucun poste. Chaque offre mérite sa version, taillée pour elle." />
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">Comment ça marche</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-bold text-navy">
            De ton CV brut à un CV qui décroche des entretiens.
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            <StepCard n="1" title="Importe ton CV" desc="Glisse ton PDF ou Word. Tes données personnelles sont anonymisées avant toute analyse." />
            <StepCard n="2" title="Colle l'offre" desc="Copie le texte de l'annonce qui t'intéresse. L'analyse en extrait les attentes clés." />
            <StepCard n="3" title="Reçois ton CV optimisé" desc="En moins de 2 minutes, télécharge un CV taillé pour le poste, prêt à envoyer." />
          </div>
        </div>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="border-t border-navy/10 bg-navy py-20 text-cream">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">Tarifs</p>
          <h2 className="mt-2 text-3xl font-bold">Le scoring est gratuit. Tu ne payes que pour débloquer ton CV optimisé.</h2>
          <p className="mx-auto mt-4 max-w-xl text-cream/70">
            Paiement unique de 27 €, sans abonnement ni engagement. Un CV optimisé = une offre ciblée.
          </p>
          <a
            href="#upload"
            className="mt-8 inline-block rounded-full bg-gold px-8 py-3 font-semibold text-navy transition hover:bg-gold-light"
          >
            Avoir mon scoring gratuit
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function StatCard({ big, label, desc }: { big: string; label: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-navy/10 bg-white p-6">
      <div className="text-3xl font-bold text-gold">{big}</div>
      <div className="mt-2 font-semibold text-navy">{label}</div>
      <p className="mt-2 text-sm text-navy/60">{desc}</p>
    </div>
  );
}

function StepCard({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="rounded-2xl border border-navy/10 bg-white p-6">
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy text-sm font-bold text-gold">
        {n}
      </div>
      <div className="mt-4 font-semibold text-navy">{title}</div>
      <p className="mt-2 text-sm text-navy/60">{desc}</p>
    </div>
  );
}
