import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-navy/10 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-gold">
            M
          </span>
          <span className="text-lg font-bold tracking-tight text-navy">
            CVcheck<span className="text-gold">byMariam</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-navy/80 sm:flex">
          <a href="#comment-ca-marche" className="hover:text-navy">Comment ça marche</a>
          <a href="#tarifs" className="hover:text-navy">Tarifs</a>
        </nav>
        <a
          href="#upload"
          className="rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-navy-light"
        >
          Avoir mon scoring gratuit
        </a>
      </div>
    </header>
  );
}
