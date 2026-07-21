export default function Footer() {
  return (
    <footer className="border-t border-navy/10 bg-navy text-cream/80">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="text-lg font-bold text-cream">
              CVcheck<span className="text-gold">byMariam</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-cream/60">
              Optimisation de CV par IA. Un CV taillé pour chaque offre, en 2 minutes.
            </p>
          </div>
          <div>
            <div className="text-sm font-semibold uppercase tracking-wide text-gold">Produit</div>
            <ul className="mt-3 space-y-2 text-sm text-cream/70">
              <li><a href="#comment-ca-marche" className="hover:text-cream">Comment ça marche</a></li>
              <li><a href="#tarifs" className="hover:text-cream">Tarifs</a></li>
            </ul>
          </div>
          <div>
            <div className="text-sm font-semibold uppercase tracking-wide text-gold">Confiance</div>
            <ul className="mt-3 space-y-2 text-sm text-cream/70">
              <li>Données anonymisées avant analyse</li>
              <li>Paiement unique, sans abonnement</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-cream/10 pt-6 text-xs text-cream/50">
          CVcheckbyMariam — un CV taillé pour chaque offre.
        </div>
      </div>
    </footer>
  );
}
