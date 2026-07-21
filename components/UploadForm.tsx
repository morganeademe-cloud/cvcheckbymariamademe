"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [jobText, setJobText] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function pickFile(f: File | undefined | null) {
    if (!f) return;
    setError(null);
    setFile(f);
  }

  async function handleSubmit() {
    if (!file) {
      setError("Ajoute d'abord ton CV (PDF ou Word).");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("cv", file);
      formData.append("jobText", jobText);

      const res = await fetch("/api/analyze", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
        setLoading(false);
        return;
      }

      router.push(`/result/${data.id}`);
    } catch {
      setError("Une erreur est survenue, réessaie.");
      setLoading(false);
    }
  }

  return (
    <div
      id="upload"
      className="w-full max-w-xl rounded-2xl border border-navy/10 bg-white/80 p-6 shadow-xl shadow-navy/5 backdrop-blur"
    >
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pickFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
          dragOver ? "border-gold bg-gold/10" : "border-navy/20 bg-cream/60"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.jpg,.jpeg,.png,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
          className="hidden"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
        {file ? (
          <p className="font-medium text-navy">{file.name}</p>
        ) : (
          <>
            <p className="font-semibold text-navy">Glisse ton CV ou clique</p>
            <p className="mt-1 text-sm text-navy/50">PDF, Word (.docx) ou photo (JPG/PNG) — max 4 Mo</p>
          </>
        )}
      </div>

      <div className="mt-4">
        <label className="mb-1.5 block text-sm font-medium text-navy/80">
          Colle l&apos;offre d&apos;emploi (optionnel, améliore le scoring)
        </label>
        <textarea
          value={jobText}
          onChange={(e) => setJobText(e.target.value)}
          rows={4}
          placeholder="Colle ici le texte de l'annonce qui t'intéresse…"
          className="w-full resize-none rounded-lg border border-navy/15 bg-white px-3 py-2 text-sm text-navy placeholder:text-navy/30 focus:border-gold focus:outline-none"
        />
      </div>

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="mt-5 w-full rounded-full bg-navy py-3 font-semibold text-cream transition hover:bg-navy-light disabled:opacity-60"
      >
        {loading ? "Analyse en cours…" : "Avoir mon scoring gratuit"}
      </button>
      <p className="mt-3 text-center text-xs text-navy/40">
        Aucune carte requise · Données anonymisées · Prêt en 2 minutes
      </p>
    </div>
  );
}
