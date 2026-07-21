// Extraction de texte à partir d'un CV uploadé (PDF, Word, ou texte brut).
// Les images (JPG/PNG) ne sont pas encore OCRisées dans cette version de démo :
// on renvoie un texte vide et l'utilisateur est invité à uploader un PDF/Word.

export async function extractCvText(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());
  const name = file.name.toLowerCase();

  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    // On importe directement la lib interne plutôt que "pdf-parse".
    // Le index.js du paquet contient un bloc de debug qui, quand `module.parent`
    // est absent (cas des environnements serverless type Vercel), tente de lire
    // un PDF de test non déployé et fait échouer l'import. Importer
    // "pdf-parse/lib/pdf-parse.js" contourne complètement ce problème.
    const pdfParse = (await import("pdf-parse/lib/pdf-parse.js")).default;
    const result = await pdfParse(buffer);
    return result.text.trim();
  }

  if (name.endsWith(".docx") || file.type.includes("wordprocessingml")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value.trim();
  }

  if (name.endsWith(".txt") || file.type === "text/plain") {
    return buffer.toString("utf-8").trim();
  }

  // Image ou format non supporté pour l'extraction de texte.
  return "";
}
